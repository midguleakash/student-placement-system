package com.akash.placement.consumer;

import com.akash.placement.event.JobApplicationEvent;
import com.akash.placement.service.KafkaEmailNotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class NotificationEventConsumer {

    private final KafkaEmailNotificationService notificationService;

    @KafkaListener(
            topics = "job-application-events",
            groupId = "placement-notification-group"
    )
    public void consumeJobApplicationEvent(JobApplicationEvent event) {

        log.info(
                "Received job application event: applicationId={}, studentUserId={}",
                event.applicationId(),
                event.studentUserId()
        );

        notificationService.processJobApplicationNotification(event);

        log.info(
                "Job application notification processed: applicationId={}",
                event.applicationId()
        );
    }
}