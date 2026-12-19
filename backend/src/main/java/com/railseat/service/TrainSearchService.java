package com.railseat.service;

import com.railseat.dto.*;
import com.railseat.entity.*;
import com.railseat.exception.BadRequestException;
import com.railseat.exception.ResourceNotFoundException;
import com.railseat.repository.*;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class TrainSearchService {

    private final TrainRepository trainRepository;
    private final TrainRouteRepository trainRouteRepository;
    private final CoachRepository coachRepository;
    private final BerthRepository berthRepository;
    private final BookingRepository bookingRepository;
    private final SeatLockRepository seatLockRepository;
    private final TrainSegmentService segmentService;
    private final FareCalculator fareCalculator;

    public TrainSearchService(TrainRepository trainRepository,
                              TrainRouteRepository trainRouteRepository,
                              CoachRepository coachRepository,
                              BerthRepository berthRepository,
                              BookingRepository bookingRepository,
                              SeatLockRepository seatLockRepository,
                              TrainSegmentService segmentService,
                              FareCalculator fareCalculator) {
        this.trainRepository = trainRepository;
        this.trainRouteRepository = trainRouteRepository;
        this.coachRepository = coachRepository;
        this.berthRepository = berthRepository;
        this.bookingRepository = bookingRepository;
        this.seatLockRepository = seatLockRepository;
        this.segmentService = segmentService;
        this.fareCalculator = fareCalculator;
    }

    public List<TrainSearchResultDto> searchTrains(String fromCode, String toCode, LocalDate journeyDate) {
        if (fromCode == null || toCode == null || fromCode.isBlank() || toCode.isBlank()) {
            throw new BadRequestException("Both origin and destination station codes are required");
        }
        String from = fromCode.trim().toUpperCase();
        String to = toCode.trim().toUpperCase();
        if (from.equals(to)) {
            throw new BadRequestException("Origin and destination stations must be different");
        }
        segmentService.validateJourneyDate(journeyDate);

        List<TrainRoute> originMatches = trainRouteRepository.findMatchingOriginRoutes(from, to);
        List<TrainSearchResultDto> results = new ArrayList<>();

        for (TrainRoute fromRoute : originMatches) {
            Train train = fromRoute.getTrain();
            if (!segmentService.runsOnDate(train, journeyDate)) {
                continue;
            }
            TrainRoute toRoute = trainRouteRepository
                    .findByTrainIdAndStationCodeIgnoreCase(train.getId(), to)
                    .orElse(null);
            if (toRoute == null) {
                continue;
            }

            int distanceKm = Math.max(0, toRoute.getDistanceKm() - fromRoute.getDistanceKm());
            int durationMin = segmentService.computeDurationMinutes(fromRoute, toRoute);
            int dayDiff = Math.max(0, toRoute.getDayOffset() - fromRoute.getDayOffset());

            List<TrainClassSummaryDto> classSummaries = buildClassSummaries(
                    train.getId(), journeyDate, fromRoute.getStopOrder(), toRoute.getStopOrder(), distanceKm
            );

            results.add(new TrainSearchResultDto(
                    train.getId(),
                    train.getTrainNumber(),
                    train.getName(),
                    train.getTrainType(),
                    train.getRunningDays(),
                    journeyDate,
                    fromRoute.getStation().getCode(),
                    fromRoute.getStation().getName(),
                    toRoute.getStation().getCode(),
                    toRoute.getStation().getName(),
                    fromRoute.getDepartureTime(),
                    toRoute.getArrivalTime(),
                    durationMin,
                    distanceKm,
                    dayDiff,
                    classSummaries
            ));
        }

        return results;
    }

    public TrainDetailDto getTrainDetail(Long trainId) {
        Train train = trainRepository.findById(trainId)
                .orElseThrow(() -> new ResourceNotFoundException("Train not found: " + trainId));

        List<TrainRouteStopDto> routes = trainRouteRepository.findByTrainIdOrderByStopOrderAsc(trainId)
                .stream()
                .map(r -> new TrainRouteStopDto(
                        r.getStopOrder(),
                        r.getStation().getCode(),
                        r.getStation().getName(),
                        r.getStation().getCity(),
                        r.getArrivalTime(),
                        r.getDepartureTime(),
                        r.getDayOffset(),
                        r.getDistanceKm()
                ))
                .toList();

        int fullDistance = routes.isEmpty() ? 100 : routes.get(routes.size() - 1).distanceKm();
        List<CoachSummaryDto> coaches = coachRepository.findByTrainIdOrderByCoachOrderAsc(trainId)
                .stream()
                .map(c -> new CoachSummaryDto(
                        c.getId(),
                        c.getCoachCode(),
                        c.getCoachClass().getCode(),
                        c.getCoachClass().getName(),
                        c.getCoachOrder(),
                        c.getTotalBerths(),
                        c.getTotalBerths(),
                        fareCalculator.calculateFare(c.getCoachClass(), fullDistance)
                ))
                .toList();

        return new TrainDetailDto(
                train.getId(),
                train.getTrainNumber(),
                train.getName(),
                train.getTrainType(),
                train.getRunningDays(),
                train.isActive(),
                routes,
                coaches
        );
    }

    private List<TrainClassSummaryDto> buildClassSummaries(Long trainId,
                                                             LocalDate journeyDate,
                                                             int fromOrder,
                                                             int toOrder,
                                                             int distanceKm) {
        List<Coach> coaches = coachRepository.findByTrainIdOrderByCoachOrderAsc(trainId);
        Set<Long> occupiedBerthIds = new HashSet<>(
                bookingRepository.findBookedBerthIdsForTrain(trainId, journeyDate, fromOrder, toOrder)
        );
        seatLockRepository.findActiveOverlappingLocksForTrain(trainId, journeyDate, fromOrder, toOrder, LocalDateTime.now())
                .forEach(sl -> occupiedBerthIds.add(sl.getBerth().getId()));

        Map<String, List<Coach>> byClass = new LinkedHashMap<>();
        for (Coach coach : coaches) {
            byClass.computeIfAbsent(coach.getCoachClass().getCode(), k -> new ArrayList<>()).add(coach);
        }

        List<TrainClassSummaryDto> summaries = new ArrayList<>();
        for (List<Coach> classCoaches : byClass.values()) {
            CoachClass cc = classCoaches.get(0).getCoachClass();
            int totalBerths = 0;
            int availableBerths = 0;
            for (Coach coach : classCoaches) {
                List<Berth> berths = berthRepository.findByCoachIdOrderByBerthNumberAsc(coach.getId());
                totalBerths += berths.size();
                for (Berth berth : berths) {
                    if (berth.getOperationalStatus() == OperationalStatus.ACTIVE
                            && !occupiedBerthIds.contains(berth.getId())) {
                        availableBerths++;
                    }
                }
            }
            BigDecimal fare = fareCalculator.calculateFare(cc, distanceKm);
            summaries.add(new TrainClassSummaryDto(
                    cc.getCode(),
                    cc.getName(),
                    fare,
                    classCoaches.size(),
                    totalBerths,
                    availableBerths
            ));
        }
        return summaries;
    }
}
