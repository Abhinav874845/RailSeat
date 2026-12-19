package com.railseat.service;

import com.railseat.dto.SeatLockRequest;
import com.railseat.dto.SeatLockResponse;
import com.railseat.entity.*;
import com.railseat.exception.BadRequestException;
import com.railseat.exception.ConflictException;
import com.railseat.exception.ResourceNotFoundException;
import com.railseat.repository.*;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;

@Service
public class SeatLockService {

    private static final int LOCK_TTL_MINUTES = 10;

    private final CoachRepository coachRepository;
    private final BerthRepository berthRepository;
    private final UserRepository userRepository;
    private final BookingRepository bookingRepository;
    private final SeatLockRepository seatLockRepository;
    private final TrainSegmentService segmentService;

    public SeatLockService(CoachRepository coachRepository,
                           BerthRepository berthRepository,
                           UserRepository userRepository,
                           BookingRepository bookingRepository,
                           SeatLockRepository seatLockRepository,
                           TrainSegmentService segmentService) {
        this.coachRepository = coachRepository;
        this.berthRepository = berthRepository;
        this.userRepository = userRepository;
        this.bookingRepository = bookingRepository;
        this.seatLockRepository = seatLockRepository;
        this.segmentService = segmentService;
    }

    @Transactional
    public SeatLockResponse lockBerths(SeatLockRequest request, Long userId) {
        List<Long> distinctIds = request.berthIds().stream().distinct().toList();
        if (distinctIds.size() != request.berthIds().size()) {
            throw new BadRequestException("Duplicate berths cannot be selected");
        }

        TrainSegmentService.Segment segment = segmentService.resolveSegment(
                request.trainId(), request.fromStationCode(), request.toStationCode(), request.journeyDate()
        );

        Coach coach = coachRepository.findByIdAndTrainId(request.coachId(), request.trainId())
                .orElseThrow(() -> new ResourceNotFoundException("Coach not found for this train"));

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        List<Berth> berths = berthRepository.findByCoachIdAndIdIn(coach.getId(), distinctIds);
        if (berths.size() != distinctIds.size()) {
            throw new BadRequestException("One or more selected berths do not belong to this coach");
        }

        for (Berth berth : berths) {
            if (berth.getOperationalStatus() != OperationalStatus.ACTIVE) {
                throw new ConflictException("Berth " + berth.getBerthLabel() + " is unavailable for booking");
            }
        }

        int fromOrder = segment.fromRoute().getStopOrder();
        int toOrder = segment.toRoute().getStopOrder();

        // Replace this user's prior temporary locks on this coach & date so re-selection stays clean
        seatLockRepository.deleteUserLocksForCoachAndDate(userId, coach.getId(), request.journeyDate());
        seatLockRepository.flush();

        Set<Long> bookedIds = new HashSet<>(
                bookingRepository.findBookedBerthIds(coach.getId(), request.journeyDate(), fromOrder, toOrder)
        );
        Set<Long> lockedByOthers = new HashSet<>();
        seatLockRepository.findActiveOverlappingLocks(
                        coach.getId(), request.journeyDate(), fromOrder, toOrder, LocalDateTime.now())
                .stream()
                .filter(sl -> !sl.getUser().getId().equals(userId))
                .forEach(sl -> lockedByOthers.add(sl.getBerth().getId()));

        for (Berth berth : berths) {
            if (bookedIds.contains(berth.getId())) {
                throw new ConflictException("Berth " + berth.getBerthLabel() + " is already booked for this segment");
            }
            if (lockedByOthers.contains(berth.getId())) {
                throw new ConflictException("Berth " + berth.getBerthLabel() + " is currently held by another passenger");
            }
        }

        String lockToken = UUID.randomUUID().toString().replace("-", "");
        LocalDateTime expiresAt = LocalDateTime.now().plusMinutes(LOCK_TTL_MINUTES);

        for (Berth berth : berths) {
            SeatLock lock = new SeatLock();
            lock.setTrain(segment.train());
            lock.setCoach(coach);
            lock.setBerth(berth);
            lock.setUser(user);
            lock.setJourneyDate(request.journeyDate());
            lock.setFromStopOrder(fromOrder);
            lock.setToStopOrder(toOrder);
            lock.setLockToken(lockToken);
            lock.setExpiresAt(expiresAt);
            seatLockRepository.save(lock);
        }

        return new SeatLockResponse(lockToken, expiresAt, distinctIds);
    }

    @Transactional
    public void releaseLocks(String lockToken, Long userId) {
        if (lockToken != null && !lockToken.isBlank()) {
            seatLockRepository.deleteByLockTokenAndUserId(lockToken.trim(), userId);
        }
    }

    @Scheduled(fixedRate = 60000)
    @Transactional
    public void purgeExpiredLocks() {
        seatLockRepository.deleteExpiredLocks(LocalDateTime.now());
    }
}
