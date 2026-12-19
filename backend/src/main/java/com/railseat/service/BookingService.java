package com.railseat.service;

import com.railseat.dto.*;
import com.railseat.entity.*;
import com.railseat.exception.*;
import com.railseat.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class BookingService {

    private static final SecureRandom RANDOM = new SecureRandom();

    private final BookingRepository bookingRepository;
    private final UserRepository userRepository;
    private final CoachRepository coachRepository;
    private final BerthRepository berthRepository;
    private final SeatLockRepository seatLockRepository;
    private final TrainRouteRepository trainRouteRepository;
    private final TrainSegmentService segmentService;
    private final FareCalculator fareCalculator;

    public BookingService(BookingRepository bookingRepository,
                          UserRepository userRepository,
                          CoachRepository coachRepository,
                          BerthRepository berthRepository,
                          SeatLockRepository seatLockRepository,
                          TrainRouteRepository trainRouteRepository,
                          TrainSegmentService segmentService,
                          FareCalculator fareCalculator) {
        this.bookingRepository = bookingRepository;
        this.userRepository = userRepository;
        this.coachRepository = coachRepository;
        this.berthRepository = berthRepository;
        this.seatLockRepository = seatLockRepository;
        this.trainRouteRepository = trainRouteRepository;
        this.segmentService = segmentService;
        this.fareCalculator = fareCalculator;
    }

    @Transactional
    public BookingResponseDto createBooking(CreateBookingRequest request, Long userId) {
        List<Long> berthIds = request.passengers().stream()
                .map(PassengerInputDto::berthId)
                .toList();
        List<Long> distinctIds = berthIds.stream().distinct().toList();
        if (distinctIds.size() != berthIds.size()) {
            throw new BadRequestException("Each passenger must be assigned a distinct berth");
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

        Map<Long, Berth> berthMap = new HashMap<>();
        for (Berth b : berths) {
            if (b.getOperationalStatus() != OperationalStatus.ACTIVE) {
                throw new ConflictException("Berth " + b.getBerthLabel() + " is unavailable");
            }
            berthMap.put(b.getId(), b);
        }

        int fromOrder = segment.fromRoute().getStopOrder();
        int toOrder = segment.toRoute().getStopOrder();

        Set<Long> bookedIds = new HashSet<>(
                bookingRepository.findBookedBerthIds(coach.getId(), request.journeyDate(), fromOrder, toOrder)
        );
        Set<Long> lockedByOthers = new HashSet<>();
        seatLockRepository.findActiveOverlappingLocks(
                        coach.getId(), request.journeyDate(), fromOrder, toOrder, LocalDateTime.now())
                .stream()
                .filter(sl -> !sl.getUser().getId().equals(userId))
                .forEach(sl -> lockedByOthers.add(sl.getBerth().getId()));

        for (Long berthId : distinctIds) {
            Berth berth = berthMap.get(berthId);
            if (bookedIds.contains(berthId)) {
                throw new ConflictException("Berth " + berth.getBerthLabel() + " was just booked by another passenger");
            }
            if (lockedByOthers.contains(berthId)) {
                throw new ConflictException("Berth " + berth.getBerthLabel() + " is currently locked by another passenger");
            }
        }

        if (request.simulatePaymentFailure()) {
            throw new PaymentFailedException(
                    "Simulated payment was declined. No ticket was booked and no amount was charged."
            );
        }

        BigDecimal perSeatFare = fareCalculator.calculateFare(coach.getCoachClass(), segment.distanceKm());
        BigDecimal totalFare = perSeatFare.multiply(BigDecimal.valueOf(request.passengers().size()));

        Booking booking = new Booking();
        booking.setPnr(generateUniquePnr());
        booking.setUser(user);
        booking.setTrain(segment.train());
        booking.setCoach(coach);
        booking.setFromStation(segment.fromRoute().getStation());
        booking.setToStation(segment.toRoute().getStation());
        booking.setFromStopOrder(fromOrder);
        booking.setToStopOrder(toOrder);
        booking.setJourneyDate(request.journeyDate());
        booking.setBookingStatus(BookingStatus.CONFIRMED);
        booking.setTotalFare(totalFare);
        booking.setContactEmail(request.contactEmail().trim());
        booking.setContactPhone(request.contactPhone().trim());

        for (PassengerInputDto pInput : request.passengers()) {
            BookingPassenger passenger = new BookingPassenger();
            passenger.setBooking(booking);
            passenger.setBerth(berthMap.get(pInput.berthId()));
            passenger.setPassengerName(pInput.passengerName().trim());
            passenger.setAge(pInput.age());
            passenger.setGender(pInput.gender());
            passenger.setFare(perSeatFare);
            passenger.setPassengerStatus(PassengerStatus.CONFIRMED);
            booking.getPassengers().add(passenger);
        }

        Payment payment = new Payment();
        payment.setBooking(booking);
        payment.setTransactionRef("SIM-" + request.paymentMethod().name() + "-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        payment.setPaymentMethod(request.paymentMethod());
        payment.setAmount(totalFare);
        payment.setPaymentStatus(PaymentStatus.SUCCESS);
        payment.setPaidAt(LocalDateTime.now());
        booking.getPayments().add(payment);

        Booking saved = bookingRepository.save(booking);

        if (request.lockToken() != null && !request.lockToken().isBlank()) {
            seatLockRepository.deleteByLockTokenAndUserId(request.lockToken().trim(), userId);
        } else {
            seatLockRepository.deleteUserLocksForCoachAndDate(userId, coach.getId(), request.journeyDate());
        }

        return toBookingResponse(saved, segment.fromRoute(), segment.toRoute());
    }

    @Transactional(readOnly = true)
    public List<BookingResponseDto> getMyBookings(Long userId) {
        return bookingRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(this::toBookingResponseWithLookup)
                .toList();
    }

    @Transactional(readOnly = true)
    public BookingResponseDto getBookingByPnr(String pnr) {
        Booking booking = bookingRepository.findByPnrIgnoreCase(pnr.trim())
                .orElseThrow(() -> new ResourceNotFoundException("No booking found for PNR " + pnr));
        return toBookingResponseWithLookup(booking);
    }

    @Transactional
    public BookingResponseDto cancelBooking(String pnr, Long userId, boolean isAdmin) {
        Booking booking = bookingRepository.findByPnrIgnoreCase(pnr.trim())
                .orElseThrow(() -> new ResourceNotFoundException("No booking found for PNR " + pnr));

        if (!isAdmin && !booking.getUser().getId().equals(userId)) {
            throw new UnauthorizedException("You can only cancel your own bookings");
        }
        if (booking.getBookingStatus() == BookingStatus.CANCELLED) {
            throw new ConflictException("Booking " + booking.getPnr() + " is already cancelled");
        }

        booking.setBookingStatus(BookingStatus.CANCELLED);
        booking.setCancelledAt(LocalDateTime.now());
        for (BookingPassenger passenger : booking.getPassengers()) {
            passenger.setPassengerStatus(PassengerStatus.CANCELLED);
        }
        for (Payment payment : booking.getPayments()) {
            if (payment.getPaymentStatus() == PaymentStatus.SUCCESS) {
                payment.setPaymentStatus(PaymentStatus.REFUNDED);
            }
        }

        Booking saved = bookingRepository.save(booking);
        return toBookingResponseWithLookup(saved);
    }

    public BookingResponseDto toBookingResponseWithLookup(Booking booking) {
        TrainRoute fromRoute = trainRouteRepository
                .findByTrainIdAndStationCodeIgnoreCase(booking.getTrain().getId(), booking.getFromStation().getCode())
                .orElse(null);
        TrainRoute toRoute = trainRouteRepository
                .findByTrainIdAndStationCodeIgnoreCase(booking.getTrain().getId(), booking.getToStation().getCode())
                .orElse(null);
        return toBookingResponse(booking, fromRoute, toRoute);
    }

    private BookingResponseDto toBookingResponse(Booking booking, TrainRoute fromRoute, TrainRoute toRoute) {
        Payment latestPayment = booking.getPayments().isEmpty()
                ? null
                : booking.getPayments().get(booking.getPayments().size() - 1);

        PaymentDto paymentDto = latestPayment == null ? null : new PaymentDto(
                latestPayment.getTransactionRef(),
                latestPayment.getPaymentMethod(),
                latestPayment.getAmount(),
                latestPayment.getPaymentStatus(),
                latestPayment.getPaidAt()
        );

        List<BookingPassengerDto> passengerDtos = booking.getPassengers().stream()
                .map(p -> new BookingPassengerDto(
                        p.getId(),
                        p.getBerth().getId(),
                        p.getBerth().getBerthNumber(),
                        p.getBerth().getBerthLabel(),
                        p.getBerth().getBerthType(),
                        p.getPassengerName(),
                        p.getAge(),
                        p.getGender(),
                        p.getFare(),
                        p.getPassengerStatus()
                ))
                .toList();

        return new BookingResponseDto(
                booking.getId(),
                booking.getPnr(),
                booking.getTrain().getTrainNumber(),
                booking.getTrain().getName(),
                booking.getCoach().getCoachCode(),
                booking.getCoach().getCoachClass().getCode(),
                booking.getCoach().getCoachClass().getName(),
                booking.getFromStation().getCode(),
                booking.getFromStation().getName(),
                booking.getToStation().getCode(),
                booking.getToStation().getName(),
                fromRoute != null ? fromRoute.getDepartureTime() : null,
                toRoute != null ? toRoute.getArrivalTime() : null,
                booking.getJourneyDate(),
                booking.getBookingStatus(),
                booking.getTotalFare(),
                booking.getContactEmail(),
                booking.getContactPhone(),
                booking.getCreatedAt(),
                booking.getCancelledAt(),
                paymentDto,
                passengerDtos
        );
    }

    private String generateUniquePnr() {
        for (int attempt = 0; attempt < 20; attempt++) {
            int num = 10_000_000 + RANDOM.nextInt(90_000_000);
            String candidate = "RS" + num;
            if (!bookingRepository.existsByPnr(candidate)) {
                return candidate;
            }
        }
        throw new IllegalStateException("Unable to generate unique PNR");
    }
}
