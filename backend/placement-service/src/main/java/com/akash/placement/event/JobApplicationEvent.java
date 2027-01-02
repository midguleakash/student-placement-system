package com.akash.placement.event;

import java.time.Instant;

public record JobApplicationEvent(
        String eventId,
        String eventType,
        Long studentUserId,
        Long applicationId,
        Long jobId,
        Instant occurredAt
) {}