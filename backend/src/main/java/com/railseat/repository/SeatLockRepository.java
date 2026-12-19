package com.railseat.repository;

import com.railseat.entity.SeatLock;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public interface SeatLockRepository extends JpaRepository<SeatLock, Long> {

    @Query("""
            SELECT sl FROM SeatLock sl
            WHERE sl.coach.id = :coachId
              AND sl.journeyDate = :journeyDate
              AND sl.expiresAt > :now
              AND sl.fromStopOrder < :toStopOrder
              AND sl.toStopOrder > :fromStopOrder
            """)
    List<SeatLock> findActiveOverlappingLocks(@Param("coachId") Long coachId,
                                              @Param("journeyDate") LocalDate journeyDate,
                                              @Param("fromStopOrder") Integer fromStopOrder,
                                              @Param("toStopOrder") Integer toStopOrder,
                                              @Param("now") LocalDateTime now);

    @Query("""
            SELECT sl FROM SeatLock sl
            WHERE sl.train.id = :trainId
              AND sl.journeyDate = :journeyDate
              AND sl.expiresAt > :now
              AND sl.fromStopOrder < :toStopOrder
              AND sl.toStopOrder > :fromStopOrder
            """)
    List<SeatLock> findActiveOverlappingLocksForTrain(@Param("trainId") Long trainId,
                                                      @Param("journeyDate") LocalDate journeyDate,
                                                      @Param("fromStopOrder") Integer fromStopOrder,
                                                      @Param("toStopOrder") Integer toStopOrder,
                                                      @Param("now") LocalDateTime now);

    List<SeatLock> findByLockTokenAndUserId(String lockToken, Long userId);

    @Modifying
    @Query("DELETE FROM SeatLock sl WHERE sl.lockToken = :lockToken AND sl.user.id = :userId")
    void deleteByLockTokenAndUserId(@Param("lockToken") String lockToken, @Param("userId") Long userId);

    @Modifying
    @Query("DELETE FROM SeatLock sl WHERE sl.user.id = :userId AND sl.coach.id = :coachId AND sl.journeyDate = :journeyDate")
    void deleteUserLocksForCoachAndDate(@Param("userId") Long userId,
                                        @Param("coachId") Long coachId,
                                        @Param("journeyDate") LocalDate journeyDate);

    @Modifying
    @Query("DELETE FROM SeatLock sl WHERE sl.expiresAt <= :now")
    int deleteExpiredLocks(@Param("now") LocalDateTime now);
}
