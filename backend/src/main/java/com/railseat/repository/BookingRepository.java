package com.railseat.repository;

import com.railseat.entity.Booking;
import com.railseat.entity.BookingStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    Optional<Booking> findByPnrIgnoreCase(String pnr);

    boolean existsByPnr(String pnr);

    List<Booking> findByUserIdOrderByCreatedAtDesc(Long userId);

    List<Booking> findAllByOrderByCreatedAtDesc();

    long countByBookingStatus(BookingStatus status);

    @Query("""
            SELECT DISTINCT bp.berth.id FROM BookingPassenger bp
            JOIN bp.booking b
            WHERE b.coach.id = :coachId
              AND b.journeyDate = :journeyDate
              AND b.bookingStatus = com.railseat.entity.BookingStatus.CONFIRMED
              AND bp.passengerStatus = com.railseat.entity.PassengerStatus.CONFIRMED
              AND b.fromStopOrder < :toStopOrder
              AND b.toStopOrder > :fromStopOrder
            """)
    List<Long> findBookedBerthIds(@Param("coachId") Long coachId,
                                  @Param("journeyDate") LocalDate journeyDate,
                                  @Param("fromStopOrder") Integer fromStopOrder,
                                  @Param("toStopOrder") Integer toStopOrder);

    @Query("""
            SELECT bp.berth.id FROM BookingPassenger bp
            JOIN bp.booking b
            WHERE b.train.id = :trainId
              AND b.journeyDate = :journeyDate
              AND b.bookingStatus = com.railseat.entity.BookingStatus.CONFIRMED
              AND bp.passengerStatus = com.railseat.entity.PassengerStatus.CONFIRMED
              AND b.fromStopOrder < :toStopOrder
              AND b.toStopOrder > :fromStopOrder
            """)
    List<Long> findBookedBerthIdsForTrain(@Param("trainId") Long trainId,
                                          @Param("journeyDate") LocalDate journeyDate,
                                          @Param("fromStopOrder") Integer fromStopOrder,
                                          @Param("toStopOrder") Integer toStopOrder);
}
