
package com.akash.auth.service;

import com.akash.auth.model.OtpVerification;
import com.akash.auth.repository.OtpRepository;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Locale;

@Service
public class OtpService {

    private static final String REGISTRATION_PURPOSE = "REGISTRATION";

    private static final int OTP_EXPIRY_MINUTES = 5;
    private static final int VERIFICATION_EXPIRY_MINUTES = 10;
    private static final int MAX_ATTEMPTS = 5;

    private final EmailService emailService;
    private final OtpRepository otpRepository;
    private final PasswordEncoder passwordEncoder;

    private final SecureRandom random = new SecureRandom();

    public OtpService(
            EmailService emailService,
            OtpRepository otpRepository,
            PasswordEncoder passwordEncoder) {

        this.emailService = emailService;
        this.otpRepository = otpRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // Generate and send OTP
    @Transactional
    public void sendOtp(String email) {

        String normalizedEmail = normalize(email);

        String otp = String.format(
                "%06d",
                random.nextInt(1_000_000)
        );

        LocalDateTime now = LocalDateTime.now();

        OtpVerification verification = otpRepository
                .findByEmailAndPurpose(
                        normalizedEmail,
                        REGISTRATION_PURPOSE
                )
                .orElseGet(OtpVerification::new);

        verification.setEmail(normalizedEmail);
        verification.setOtpHash(passwordEncoder.encode(otp));
        verification.setPurpose(REGISTRATION_PURPOSE);
        verification.setExpiresAt(
                now.plusMinutes(OTP_EXPIRY_MINUTES)
        );
        verification.setVerificationExpiresAt(null);
        verification.setVerifiedAt(null);
        verification.setConsumedAt(null);
        verification.setAttempts(0);

        OtpVerification saved =
                otpRepository.save(verification);

        try {

            emailService.sendOtpEmail(normalizedEmail, otp);

        } catch (RuntimeException ex) {

            otpRepository.delete(saved);

            throw new IllegalStateException(
                    "Unable to send OTP email. Please try again."
            );
        }
    }

    // Verify OTP
    @Transactional(noRollbackFor = IllegalArgumentException.class)
    public void verifyOtp(String email, String otp) {

        String normalizedEmail = normalize(email);

        OtpVerification verification = otpRepository
                .findByEmailAndPurpose(
                        normalizedEmail,
                        REGISTRATION_PURPOSE
                )
                .orElseThrow(() -> new IllegalArgumentException(
                        "OTP not found. Please request a new OTP."
                ));

        if (verification.getVerifiedAt() != null) {
            throw new IllegalArgumentException(
                    "Email has already been verified."
            );
        }

        if (LocalDateTime.now().isAfter(
                verification.getExpiresAt())) {

            otpRepository.delete(verification);

            throw new IllegalArgumentException(
                    "OTP has expired. Please request a new OTP."
            );
        }

        if (verification.getAttempts() >= MAX_ATTEMPTS) {

            otpRepository.delete(verification);

            throw new IllegalArgumentException(
                    "Maximum OTP attempts exceeded. Request a new OTP."
            );
        }

        if (!passwordEncoder.matches(
                otp,
                verification.getOtpHash())) {

            verification.setAttempts(
                    verification.getAttempts() + 1
            );

            otpRepository.save(verification);

            throw new IllegalArgumentException(
                    "Invalid OTP."
            );
        }

        // Mark email as verified
        LocalDateTime now = LocalDateTime.now();

        verification.setVerifiedAt(now);

        verification.setVerificationExpiresAt(
                now.plusMinutes(VERIFICATION_EXPIRY_MINUTES)
        );

        otpRepository.save(verification);
    }

    // Check email verification status
    public boolean isEmailVerified(String email) {

        String normalizedEmail = normalize(email);

        return otpRepository
                .findByEmailAndPurpose(
                        normalizedEmail,
                        REGISTRATION_PURPOSE
                )
                .filter(verification ->
                        verification.getVerifiedAt() != null
                                && verification.getConsumedAt() == null
                                && verification.getVerificationExpiresAt() != null
                                && LocalDateTime.now().isBefore(
                                verification.getVerificationExpiresAt()
                        )
                )
                .isPresent();
    }

    // Consume verification after registration
    @Transactional
    public boolean consumeEmailVerification(String email) {

        String normalizedEmail = normalize(email);

        OtpVerification verification = otpRepository
                .findByEmailAndPurpose(
                        normalizedEmail,
                        REGISTRATION_PURPOSE
                )
                .orElse(null);

        if (verification == null) {
            return false;
        }

        boolean valid =
                verification.getVerifiedAt() != null
                        && verification.getConsumedAt() == null
                        && verification.getVerificationExpiresAt() != null
                        && LocalDateTime.now().isBefore(
                        verification.getVerificationExpiresAt()
                );

        if (!valid) {
            otpRepository.delete(verification);
            return false;
        }

        verification.setConsumedAt(LocalDateTime.now());

        otpRepository.delete(verification);

        return true;
    }

    private String normalize(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}
