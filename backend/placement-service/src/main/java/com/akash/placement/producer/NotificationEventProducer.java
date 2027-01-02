package com.akash.placement.producer;

import com.akash.placement.event.JobApplicationEvent;
import lombok.RequiredArgsConstructor;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.UUID;

@Component
@RequiredArgsConstructor
public class NotificationEventProducer {

    private static final String TOPIC =
            "job-application-events";

    private final KafkaTemplate<String, JobApplicationEvent>
            kafkaTemplate;

    public void publishJobApplicationEvent(
            Long studentUserId,
            Long applicationId,
            Long jobId) {

        JobApplicationEvent event = new JobApplicationEvent(
                UUID.randomUUID().toString(),
                "STUDENT_APPLIED",
                studentUserId,
                applicationId,
                jobId,
                Instant.now()
        );

        System.out.println("KAFKA PRODUCER METHOD CALLED");

        kafkaTemplate.send(
                TOPIC,
                applicationId.toString(),
                event
        ).whenComplete((result, exception) -> {

            if (exception != null) {
                System.err.println(
                        "KAFKA EVENT PUBLISH FAILED: " + exception.getMessage()
                );
            } else {
                System.out.println(
                        "KAFKA EVENT PUBLISHED SUCCESSFULLY: applicationId="
                                + applicationId
                                + ", partition="
                                + result.getRecordMetadata().partition()
                                + ", offset="
                                + result.getRecordMetadata().offset()
                );
            }
        });
    }
}