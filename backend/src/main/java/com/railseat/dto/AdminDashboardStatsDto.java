package com.railseat.dto;

import java.math.BigDecimal;

public record AdminDashboardStatsDto(
        long totalStations,
        long totalTrains,
        long totalBookings,
        long confirmedBookings,
        long cancelledBookings,
        BigDecimal simulatedRevenue
) {}
