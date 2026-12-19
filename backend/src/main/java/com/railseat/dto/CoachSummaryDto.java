package com.railseat.dto;

import java.math.BigDecimal;

public record CoachSummaryDto(
        Long coachId,
        String coachCode,
        String classCode,
        String className,
        Integer coachOrder,
        Integer totalBerths,
        int availableBerths,
        BigDecimal farePerSeat
) {}
