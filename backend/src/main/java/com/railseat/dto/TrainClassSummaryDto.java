package com.railseat.dto;

import java.math.BigDecimal;

public record TrainClassSummaryDto(
        String classCode,
        String className,
        BigDecimal fare,
        int totalCoaches,
        int totalBerths,
        int availableBerths
) {}
