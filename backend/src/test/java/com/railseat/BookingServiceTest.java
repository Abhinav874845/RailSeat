package com.railseat;

import com.railseat.dto.BookingResponseDto;
import com.railseat.dto.CreateBookingRequest;
import com.railseat.dto.PassengerInputDto;
import com.railseat.entity.*;
import com.railseat.exception.PaymentFailedException;
import com.railseat.repository.*;
import com.railseat.service.*;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Spy;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class BookingServiceTest {

    @Mock private BookingRepository bookingRepository;
    @Mock private UserRepository userRepository;
    @Mock private CoachRepository coachRepository;
    @Mock private BerthRepository berthRepository;
    @Mock private SeatLockRepository seatLockRepository;
    @Mock private TrainRouteRepository trainRouteRepository;
    @Mock private TrainSegmentService segmentService;
    @Spy private FareCalculator fareCalculator = new FareCalculator();

    @InjectMocks
    private BookingService bookingService;

    @Test
    void simulatedPaymentFailureDoesNotCreateBooking() {
        LocalDate date = LocalDate.now().plusDays(1);
        CreateBookingRequest req = new CreateBookingRequest(
                1L, 4L, date, "NDLS", "MMCT", null,
                "demo@railseat.in", "9876543210", PaymentMethod.UPI, true,
                List.of(new PassengerInputDto(10L, "Aarav", 24, Gender.MALE))
        );

        stubBasicSegmentAndBerth(date);

        assertThrows(PaymentFailedException.class, () -> bookingService.createBooking(req, 1L));
        verify(bookingRepository, never()).save(any());
    }

    @Test
    void createsConfirmedBookingWithPnrAndPayment() {
        LocalDate date = LocalDate.now().plusDays(1);
        CreateBookingRequest req = new CreateBookingRequest(
                1L, 4L, date, "NDLS", "MMCT", "tok123",
                "demo@railseat.in", "9876543210", PaymentMethod.UPI, false,
                List.of(new PassengerInputDto(10L, "Aarav", 24, Gender.MALE))
        );

        stubBasicSegmentAndBerth(date);
        when(bookingRepository.existsByPnr(anyString())).thenReturn(false);
        when(bookingRepository.save(any(Booking.class))).thenAnswer(inv -> {
            Booking b = inv.getArgument(0);
            b.setId(55L);
            return b;
        });

        BookingResponseDto res = bookingService.createBooking(req, 1L);

        assertNotNull(res.pnr());
        assertTrue(res.pnr().startsWith("RS"));
        assertEquals(BookingStatus.CONFIRMED, res.bookingStatus());
        assertEquals(PaymentStatus.SUCCESS, res.payment().paymentStatus());
        assertEquals(new BigDecimal("2148.30"), res.totalFare());
        verify(seatLockRepository).deleteByLockTokenAndUserId("tok123", 1L);
    }

    private void stubBasicSegmentAndBerth(LocalDate date) {
        Train train = new Train();
        train.setId(1L);
        train.setTrainNumber("12952");
        train.setName("Mumbai Rajdhani");

        Station s1 = new Station();
        s1.setCode("NDLS");
        s1.setName("New Delhi");
        Station s2 = new Station();
        s2.setCode("MMCT");
        s2.setName("Mumbai Central");

        TrainRoute r1 = new TrainRoute();
        r1.setStation(s1);
        r1.setStopOrder(1);
        TrainRoute r2 = new TrainRoute();
        r2.setStation(s2);
        r2.setStopOrder(7);

        when(segmentService.resolveSegment(1L, "NDLS", "MMCT", date))
                .thenReturn(new TrainSegmentService.Segment(train, r1, r2, 1386));

        CoachClass cc = new CoachClass();
        cc.setCode("3A");
        cc.setName("AC 3 Tier");
        cc.setBaseFarePerKm(new BigDecimal("1.55"));
        cc.setMinFare(new BigDecimal("480.00"));

        Coach coach = new Coach();
        coach.setId(4L);
        coach.setCoachCode("B1");
        coach.setCoachClass(cc);
        when(coachRepository.findByIdAndTrainId(4L, 1L)).thenReturn(Optional.of(coach));

        User user = new User();
        user.setId(1L);
        when(userRepository.findById(1L)).thenReturn(Optional.of(user));

        Berth berth = new Berth();
        berth.setId(10L);
        berth.setBerthNumber(5);
        berth.setBerthLabel("5");
        berth.setBerthType(BerthType.MB);
        berth.setOperationalStatus(OperationalStatus.ACTIVE);
        when(berthRepository.findByCoachIdAndIdIn(4L, List.of(10L))).thenReturn(List.of(berth));
        when(bookingRepository.findBookedBerthIds(4L, date, 1, 7)).thenReturn(List.of());
        when(seatLockRepository.findActiveOverlappingLocks(eq(4L), eq(date), eq(1), eq(7), any()))
                .thenReturn(List.of());
    }
}
