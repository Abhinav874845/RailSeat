package com.railseat.service;

import com.railseat.dto.AdminDashboardStatsDto;
import com.railseat.dto.BookingResponseDto;
import com.railseat.dto.TrainDetailDto;
import com.railseat.entity.*;
import com.railseat.exception.ResourceNotFoundException;
import com.railseat.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class AdminService {

    private final StationRepository stationRepository;
    private final TrainRepository trainRepository;
    private final BookingRepository bookingRepository;
    private final PaymentRepository paymentRepository;
    private final BerthRepository berthRepository;
    private final TrainSearchService trainSearchService;
    private final BookingService bookingService;

    public AdminService(StationRepository stationRepository,
                        TrainRepository trainRepository,
                        BookingRepository bookingRepository,
                        PaymentRepository paymentRepository,
                        BerthRepository berthRepository,
                        TrainSearchService trainSearchService,
                        BookingService bookingService) {
        this.stationRepository = stationRepository;
        this.trainRepository = trainRepository;
        this.bookingRepository = bookingRepository;
        this.paymentRepository = paymentRepository;
        this.berthRepository = berthRepository;
        this.trainSearchService = trainSearchService;
        this.bookingService = bookingService;
    }

    public AdminDashboardStatsDto getStats() {
        BigDecimal revenue = paymentRepository.sumAmountByStatus(PaymentStatus.SUCCESS);
        return new AdminDashboardStatsDto(
                stationRepository.count(),
                trainRepository.count(),
                bookingRepository.count(),
                bookingRepository.countByBookingStatus(BookingStatus.CONFIRMED),
                bookingRepository.countByBookingStatus(BookingStatus.CANCELLED),
                revenue != null ? revenue : BigDecimal.ZERO
        );
    }

    public List<TrainDetailDto> getAllTrains() {
        return trainRepository.findAllByOrderByTrainNumberAsc()
                .stream()
                .map(t -> trainSearchService.getTrainDetail(t.getId()))
                .toList();
    }

    @Transactional
    public TrainDetailDto toggleTrainActive(Long trainId, boolean active) {
        Train train = trainRepository.findById(trainId)
                .orElseThrow(() -> new ResourceNotFoundException("Train not found: " + trainId));
        train.setActive(active);
        trainRepository.save(train);
        return trainSearchService.getTrainDetail(trainId);
    }

    @Transactional(readOnly = true)
    public List<BookingResponseDto> getAllBookings() {
        return bookingRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(bookingService::toBookingResponseWithLookup)
                .toList();
    }

    @Transactional
    public void updateBerthStatus(Long berthId, OperationalStatus status) {
        Berth berth = berthRepository.findById(berthId)
                .orElseThrow(() -> new ResourceNotFoundException("Berth not found: " + berthId));
        berth.setOperationalStatus(status);
        berthRepository.save(berth);
    }
}
