package com.railseat.service;

import com.railseat.dto.*;
import com.railseat.entity.*;
import com.railseat.exception.ResourceNotFoundException;
import com.railseat.repository.*;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class SeatAvailabilityService {

    private final CoachRepository coachRepository;
    private final BerthRepository berthRepository;
    private final BookingRepository bookingRepository;
    private final SeatLockRepository seatLockRepository;
    private final TrainSegmentService segmentService;
    private final FareCalculator fareCalculator;

    public SeatAvailabilityService(CoachRepository coachRepository,
                                   BerthRepository berthRepository,
                                   BookingRepository bookingRepository,
                                   SeatLockRepository seatLockRepository,
                                   TrainSegmentService segmentService,
                                   FareCalculator fareCalculator) {
        this.coachRepository = coachRepository;
        this.berthRepository = berthRepository;
        this.bookingRepository = bookingRepository;
        this.seatLockRepository = seatLockRepository;
        this.segmentService = segmentService;
        this.fareCalculator = fareCalculator;
    }

    public List<CoachSummaryDto> getCoachesForTrain(Long trainId,
                                                    String classCode,
                                                    LocalDate journeyDate,
                                                    String fromCode,
                                                    String toCode) {
        TrainSegmentService.Segment segment = segmentService.resolveSegment(trainId, fromCode, toCode, journeyDate);
        List<Coach> coaches = (classCode == null || classCode.isBlank())
                ? coachRepository.findByTrainIdOrderByCoachOrderAsc(trainId)
                : coachRepository.findByTrainIdAndCoachClassCodeIgnoreCaseOrderByCoachOrderAsc(trainId, classCode.trim());

        Set<Long> trainBooked = new HashSet<>(bookingRepository.findBookedBerthIdsForTrain(
                trainId, journeyDate, segment.fromRoute().getStopOrder(), segment.toRoute().getStopOrder()));
        Set<Long> trainLocked = new HashSet<>();
        seatLockRepository.findActiveOverlappingLocksForTrain(
                        trainId, journeyDate, segment.fromRoute().getStopOrder(), segment.toRoute().getStopOrder(), LocalDateTime.now())
                .forEach(sl -> trainLocked.add(sl.getBerth().getId()));

        return coaches.stream().map(coach -> {
            List<Berth> berths = berthRepository.findByCoachIdOrderByBerthNumberAsc(coach.getId());
            int avail = 0;
            for (Berth b : berths) {
                if (b.getOperationalStatus() == OperationalStatus.ACTIVE
                        && !trainBooked.contains(b.getId())
                        && !trainLocked.contains(b.getId())) {
                    avail++;
                }
            }
            return new CoachSummaryDto(
                    coach.getId(),
                    coach.getCoachCode(),
                    coach.getCoachClass().getCode(),
                    coach.getCoachClass().getName(),
                    coach.getCoachOrder(),
                    coach.getTotalBerths(),
                    avail,
                    fareCalculator.calculateFare(coach.getCoachClass(), segment.distanceKm())
            );
        }).toList();
    }

    public CoachSeatMapDto getCoachSeatMap(Long trainId,
                                           Long coachId,
                                           LocalDate journeyDate,
                                           String fromCode,
                                           String toCode,
                                           Long currentUserId) {
        TrainSegmentService.Segment segment = segmentService.resolveSegment(trainId, fromCode, toCode, journeyDate);
        Coach coach = coachRepository.findByIdAndTrainId(coachId, trainId)
                .orElseThrow(() -> new ResourceNotFoundException("Coach not found for this train"));

        int fromOrder = segment.fromRoute().getStopOrder();
        int toOrder = segment.toRoute().getStopOrder();
        BigDecimal fare = fareCalculator.calculateFare(coach.getCoachClass(), segment.distanceKm());

        Set<Long> bookedIds = new HashSet<>(
                bookingRepository.findBookedBerthIds(coachId, journeyDate, fromOrder, toOrder)
        );
        List<SeatLock> activeLocks = seatLockRepository.findActiveOverlappingLocks(
                coachId, journeyDate, fromOrder, toOrder, LocalDateTime.now()
        );

        Set<Long> lockedByOthers = new HashSet<>();
        Set<Long> lockedByMe = new HashSet<>();
        for (SeatLock lock : activeLocks) {
            if (currentUserId != null && lock.getUser().getId().equals(currentUserId)) {
                lockedByMe.add(lock.getBerth().getId());
            } else {
                lockedByOthers.add(lock.getBerth().getId());
            }
        }

        List<Berth> berths = berthRepository.findByCoachIdOrderByBerthNumberAsc(coachId);
        List<BerthSeatDto> seatDtos = new ArrayList<>(berths.size());
        int availableCount = 0;
        int bookedCount = 0;
        int unavailableCount = 0;

        for (Berth berth : berths) {
            BerthStatus status;
            boolean isMine = lockedByMe.contains(berth.getId());
            if (berth.getOperationalStatus() == OperationalStatus.UNAVAILABLE) {
                status = BerthStatus.UNAVAILABLE;
                unavailableCount++;
            } else if (bookedIds.contains(berth.getId()) || lockedByOthers.contains(berth.getId())) {
                status = BerthStatus.BOOKED;
                bookedCount++;
            } else {
                status = BerthStatus.AVAILABLE;
                availableCount++;
            }

            seatDtos.add(new BerthSeatDto(
                    berth.getId(),
                    berth.getBerthNumber(),
                    berth.getBerthLabel(),
                    berth.getBerthType(),
                    berth.getBayNumber(),
                    berth.getPositionInBay(),
                    berth.isWindow(),
                    status,
                    fare,
                    isMine
            ));
        }

        List<CoachSummaryDto> siblingCoaches = getCoachesForTrain(
                trainId, null, journeyDate, fromCode, toCode
        );

        return new CoachSeatMapDto(
                segment.train().getId(),
                segment.train().getTrainNumber(),
                segment.train().getName(),
                coach.getId(),
                coach.getCoachCode(),
                coach.getCoachClass().getCode(),
                coach.getCoachClass().getName(),
                coach.getCoachClass().getBerthsPerBay(),
                journeyDate,
                segment.fromRoute().getStation().getCode(),
                segment.fromRoute().getStation().getName(),
                segment.toRoute().getStation().getCode(),
                segment.toRoute().getStation().getName(),
                fare,
                availableCount,
                bookedCount,
                unavailableCount,
                siblingCoaches,
                seatDtos
        );
    }
}
