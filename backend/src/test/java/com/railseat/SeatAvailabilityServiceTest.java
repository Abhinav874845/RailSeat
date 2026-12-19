package com.railseat;

import com.railseat.dto.BerthStatus;
import com.railseat.dto.CoachSeatMapDto;
import com.railseat.entity.*;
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
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class SeatAvailabilityServiceTest {

    @Mock private CoachRepository coachRepository;
    @Mock private BerthRepository berthRepository;
    @Mock private BookingRepository bookingRepository;
    @Mock private SeatLockRepository seatLockRepository;
    @Mock private TrainSegmentService segmentService;
    @Spy private FareCalculator fareCalculator = new FareCalculator();

    @InjectMocks
    private SeatAvailabilityService seatAvailabilityService;

    @Test
    void classifiesAvailableBookedLockedAndUnavailableBerths() {
        LocalDate date = LocalDate.now().plusDays(2);
        Train train = new Train();
        train.setId(1L);
        train.setTrainNumber("12952");
        train.setName("Mumbai Rajdhani");

        Station from = new Station();
        from.setCode("NDLS");
        from.setName("New Delhi");
        Station to = new Station();
        to.setCode("MMCT");
        to.setName("Mumbai Central");

        TrainRoute r1 = new TrainRoute();
        r1.setStation(from);
        r1.setStopOrder(1);
        TrainRoute r2 = new TrainRoute();
        r2.setStation(to);
        r2.setStopOrder(7);

        when(segmentService.resolveSegment(1L, "NDLS", "MMCT", date))
                .thenReturn(new TrainSegmentService.Segment(train, r1, r2, 1386));

        CoachClass cc = new CoachClass();
        cc.setCode("3A");
        cc.setName("AC 3 Tier");
        cc.setBaseFarePerKm(new BigDecimal("1.55"));
        cc.setMinFare(new BigDecimal("480.00"));
        cc.setBerthsPerBay(8);

        Coach coach = new Coach();
        coach.setId(4L);
        coach.setCoachCode("B1");
        coach.setCoachClass(cc);
        coach.setCoachOrder(4);
        coach.setTotalBerths(4);

        when(coachRepository.findByIdAndTrainId(4L, 1L)).thenReturn(Optional.of(coach));
        when(coachRepository.findByTrainIdOrderByCoachOrderAsc(1L)).thenReturn(List.of(coach));

        Berth b1 = makeBerth(101L, 1, OperationalStatus.ACTIVE);
        Berth b2 = makeBerth(102L, 2, OperationalStatus.ACTIVE);
        Berth b3 = makeBerth(103L, 3, OperationalStatus.ACTIVE);
        Berth b4 = makeBerth(104L, 72, OperationalStatus.UNAVAILABLE);

        when(berthRepository.findByCoachIdOrderByBerthNumberAsc(4L)).thenReturn(List.of(b1, b2, b3, b4));
        when(bookingRepository.findBookedBerthIds(4L, date, 1, 7)).thenReturn(List.of(101L));

        User otherUser = new User();
        otherUser.setId(99L);
        SeatLock otherLock = new SeatLock();
        otherLock.setBerth(b2);
        otherLock.setUser(otherUser);
        otherLock.setExpiresAt(LocalDateTime.now().plusMinutes(5));
        when(seatLockRepository.findActiveOverlappingLocks(eq(4L), eq(date), eq(1), eq(7), any()))
                .thenReturn(List.of(otherLock));

        CoachSeatMapDto map = seatAvailabilityService.getCoachSeatMap(1L, 4L, date, "NDLS", "MMCT", 1L);

        assertEquals(1, map.availableCount());
        assertEquals(2, map.bookedCount());
        assertEquals(1, map.unavailableCount());
        assertEquals(BerthStatus.BOOKED, map.berths().get(0).status());
        assertEquals(BerthStatus.BOOKED, map.berths().get(1).status());
        assertEquals(BerthStatus.AVAILABLE, map.berths().get(2).status());
        assertEquals(BerthStatus.UNAVAILABLE, map.berths().get(3).status());
    }

    private Berth makeBerth(Long id, int num, OperationalStatus status) {
        Berth b = new Berth();
        b.setId(id);
        b.setBerthNumber(num);
        b.setBerthLabel(String.valueOf(num));
        b.setBerthType(BerthType.LB);
        b.setBayNumber(1);
        b.setPositionInBay(num);
        b.setOperationalStatus(status);
        return b;
    }
}
