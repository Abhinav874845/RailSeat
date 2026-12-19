package com.railseat.dto;

import com.railseat.entity.BookingStatus;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

public record BookingResponseDto(
        Long bookingId,
        String pnr,
        String trainNumber,
        String trainName,
        String coachCode,
        String classCode,
        String className,
        String fromStationCode,
        String fromStationName,
        String toStationCode,
        String toStationName,
        LocalTime departureTime,
        LocalTime arrivalTime,
        LocalDate journeyDate,
        BookingStatus bookingStatus,
        BigDecimal totalFare,
        String contactEmail,
        String contactPhone,
        LocalDateTime createdAt,
        LocalDateTime cancelledAt,
        PaymentDto payment,
        List<BookingPassengerDto> passengers
) {}
