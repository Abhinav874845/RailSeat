package com.railseat.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public record CoachSeatMapDto(
        Long trainId,
        String trainNumber,
        String trainName,
        Long coachId,
        String coachCode,
        String classCode,
        String className,
        Integer berthsPerBay,
        LocalDate journeyDate,
        String fromStationCode,
        String fromStationName,
        String toStationCode,
        String toStationName,
        BigDecimal farePerSeat,
        int availableCount,
        int bookedCount,
        int unavailableCount,
        List<CoachSummaryDto> availableCoaches,
        List<BerthSeatDto> berths
) {}
