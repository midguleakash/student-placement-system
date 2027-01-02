package com.akash.placement.service;

import com.akash.placement.event.JobApplicationEvent;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class KafkaEmailNotificationService {

    private final ApplicantDetailsClient applicantDetailsClient;
    private final EmailService emailService;

    public void processJobApplicationNotification(
            JobApplicationEvent event) {

        String email = applicantDetailsClient
                .getStudentEmail(event.studentUserId());

        String name = applicantDetailsClient
                .getStudentName(event.studentUserId());

        if (email == null || email.isBlank()) {
            throw new IllegalStateException(
                    "Student email not found"
            );
        }

        emailService.sendJobApplicationConfirmationEmail(
                email,
                name != null ? name : "Student",
                "Job Application #" + event.jobId(),
                "Student Placement System"
        );
    }
}