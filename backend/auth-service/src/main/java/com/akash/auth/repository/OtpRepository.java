
package com.akash.auth.repository;

import com.akash.auth.model.OtpVerification;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface OtpRepository
        extends JpaRepository<OtpVerification, Long> {

    Optional<OtpVerification> findByEmailAndPurpose(
            String email,
            String purpose
    );

    boolean existsByEmailAndPurpose(
            String email,
            String purpose
    );
}
