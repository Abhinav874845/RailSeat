package com.railseat.dto;

import java.time.LocalTime;

public record TrainRouteStopDto(
        Integer stopOrder,
        String stationCode,
        String stationName,
        String city,
        LocalTime arrivalTime,
        LocalTime departureTime,
        Integer dayOffset,
        Integer distanceKm
) {}
