package com.railseat.service;

import com.railseat.entity.Train;
import com.railseat.entity.TrainRoute;
import com.railseat.exception.BadRequestException;
import com.railseat.exception.ResourceNotFoundException;
import com.railseat.repository.TrainRepository;
import com.railseat.repository.TrainRouteRepository;
import org.springframework.stereotype.Component;

import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.TextStyle;
import java.util.Locale;

@Component
public class TrainSegmentService {

    public record Segment(Train train, TrainRoute fromRoute, TrainRoute toRoute, int distanceKm) {}

    private final TrainRepository trainRepository;
    private final TrainRouteRepository trainRouteRepository;

    public TrainSegmentService(TrainRepository trainRepository,
                               TrainRouteRepository trainRouteRepository) {
        this.trainRepository = trainRepository;
        this.trainRouteRepository = trainRouteRepository;
    }

    public Segment resolveSegment(Long trainId, String fromCode, String toCode, LocalDate journeyDate) {
        validateJourneyDate(journeyDate);
        Train train = trainRepository.findById(trainId)
                .orElseThrow(() -> new ResourceNotFoundException("Train not found: " + trainId));
        if (!train.isActive()) {
            throw new BadRequestException("This train is currently inactive");
        }
        validateTrainRunsOnDate(train, journeyDate);

        TrainRoute fromRoute = trainRouteRepository.findByTrainIdAndStationCodeIgnoreCase(trainId, fromCode.trim())
                .orElseThrow(() -> new BadRequestException("Train does not stop at origin station " + fromCode));
        TrainRoute toRoute = trainRouteRepository.findByTrainIdAndStationCodeIgnoreCase(trainId, toCode.trim())
                .orElseThrow(() -> new BadRequestException("Train does not stop at destination station " + toCode));

        if (fromRoute.getStopOrder() >= toRoute.getStopOrder()) {
            throw new BadRequestException("Origin station must precede destination station on this train route");
        }

        int distance = Math.max(0, toRoute.getDistanceKm() - fromRoute.getDistanceKm());
        return new Segment(train, fromRoute, toRoute, distance);
    }

    public void validateJourneyDate(LocalDate journeyDate) {
        if (journeyDate == null) {
            throw new BadRequestException("Journey date is required");
        }
        if (journeyDate.isBefore(LocalDate.now())) {
            throw new BadRequestException("Journey date cannot be in the past");
        }
        if (journeyDate.isAfter(LocalDate.now().plusDays(120))) {
            throw new BadRequestException("Bookings can only be made up to 120 days in advance");
        }
    }

    public boolean runsOnDate(Train train, LocalDate date) {
        String dayAbbr = date.getDayOfWeek().getDisplayName(TextStyle.SHORT, Locale.ENGLISH).toUpperCase();
        return train.getRunningDays().toUpperCase().contains(dayAbbr);
    }

    public void validateTrainRunsOnDate(Train train, LocalDate date) {
        if (!runsOnDate(train, date)) {
            throw new BadRequestException("Train " + train.getTrainNumber() + " does not operate on " + date.getDayOfWeek());
        }
    }

    public int computeDurationMinutes(TrainRoute fromRoute, TrainRoute toRoute) {
        LocalTime dep = fromRoute.getDepartureTime() != null ? fromRoute.getDepartureTime() : fromRoute.getArrivalTime();
        LocalTime arr = toRoute.getArrivalTime() != null ? toRoute.getArrivalTime() : toRoute.getDepartureTime();
        if (dep == null || arr == null) {
            return 0;
        }
        int dayDiff = Math.max(0, toRoute.getDayOffset() - fromRoute.getDayOffset());
        LocalDate baseDate = LocalDate.of(2026, 1, 1);
        LocalDateTime start = LocalDateTime.of(baseDate, dep);
        LocalDateTime end = LocalDateTime.of(baseDate.plusDays(dayDiff), arr);
        return (int) Math.max(0, Duration.between(start, end).toMinutes());
    }
}
