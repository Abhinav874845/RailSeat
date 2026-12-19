package com.railseat.repository;

import com.railseat.entity.Station;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface StationRepository extends JpaRepository<Station, Long> {
    Optional<Station> findByCodeIgnoreCase(String code);

    List<Station> findAllByOrderByCityAscNameAsc();

    @Query("""
            SELECT s FROM Station s
            WHERE LOWER(s.code) LIKE LOWER(CONCAT('%', :q, '%'))
               OR LOWER(s.name) LIKE LOWER(CONCAT('%', :q, '%'))
               OR LOWER(s.city) LIKE LOWER(CONCAT('%', :q, '%'))
            ORDER BY s.city ASC, s.name ASC
            """)
    List<Station> searchStations(@Param("q") String query);
}
