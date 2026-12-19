package com.railseat.dto;

import com.railseat.entity.TrainType;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public record TrainSearchResultDto(
        Long trainId,
        String trainNumber,
        String trainName,
        TrainType trainType,
        String runningDays,
        LocalDate journeyDate,
        String fromStationCode,
        String fromStationName,
        String toStationCode,
        String toStationName,
        LocalTime departureTime,
        LocalTime arrivalTime,
        int durationMinutes,
        int distanceKm,
        int dayOffsetDifference,
        List<TrainClassSummaryDto> classes
) {}
