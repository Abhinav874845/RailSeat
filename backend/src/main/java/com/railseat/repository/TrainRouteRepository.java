package com.railseat.repository;

import com.railseat.entity.TrainRoute;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface TrainRouteRepository extends JpaRepository<TrainRoute, Long> {

    List<TrainRoute> findByTrainIdOrderByStopOrderAsc(Long trainId);

    Optional<TrainRoute> findByTrainIdAndStationCodeIgnoreCase(Long trainId, String stationCode);

    @Query("""
            SELECT rFrom FROM TrainRoute rFrom
            JOIN TrainRoute rTo ON rFrom.train.id = rTo.train.id
            WHERE UPPER(rFrom.station.code) = UPPER(:fromCode)
              AND UPPER(rTo.station.code) = UPPER(:toCode)
              AND rFrom.stopOrder < rTo.stopOrder
              AND rFrom.train.active = true
            ORDER BY rFrom.departureTime ASC
            """)
    List<TrainRoute> findMatchingOriginRoutes(@Param("fromCode") String fromCode,
                                              @Param("toCode") String toCode);
}
