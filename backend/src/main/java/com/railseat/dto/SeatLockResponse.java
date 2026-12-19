package com.railseat.dto;

import java.time.LocalDateTime;
import java.util.List;

public record SeatLockResponse(
        String lockToken,
        LocalDateTime expiresAt,
        List<Long> lockedBerthIds
) {}
