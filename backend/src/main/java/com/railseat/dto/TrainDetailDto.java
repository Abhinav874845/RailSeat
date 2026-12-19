package com.railseat.dto;

import com.railseat.entity.TrainType;
import java.util.List;

public record TrainDetailDto(
        Long id,
        String trainNumber,
        String name,
        TrainType trainType,
        String runningDays,
        boolean active,
        List<TrainRouteStopDto> routes,
        List<CoachSummaryDto> coaches
) {}
