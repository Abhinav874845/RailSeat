package com.railseat.repository;

import com.railseat.entity.Berth;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface BerthRepository extends JpaRepository<Berth, Long> {
    List<Berth> findByCoachIdOrderByBerthNumberAsc(Long coachId);
    List<Berth> findByCoachIdAndIdIn(Long coachId, List<Long> ids);
}
