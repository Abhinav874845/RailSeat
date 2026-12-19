package com.railseat.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.util.List;

public record SeatLockRequest(
        @NotNull(message = "Train ID is required")
        Long trainId,

        @NotNull(message = "Coach ID is required")
        Long coachId,

        @NotNull(message = "Journey date is required")
        LocalDate journeyDate,

        @NotBlank(message = "Origin station code is required")
        String fromStationCode,

        @NotBlank(message = "Destination station code is required")
        String toStationCode,

        @NotEmpty(message = "Select at least one berth")
        @Size(max = 6, message = "You can select up to 6 berths per booking")
        List<Long> berthIds
) {}
