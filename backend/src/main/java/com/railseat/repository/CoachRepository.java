package com.railseat.repository;

import com.railseat.entity.Coach;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CoachRepository extends JpaRepository<Coach, Long> {
    List<Coach> findByTrainIdOrderByCoachOrderAsc(Long trainId);
    List<Coach> findByTrainIdAndCoachClassCodeIgnoreCaseOrderByCoachOrderAsc(Long trainId, String classCode);
    Optional<Coach> findByIdAndTrainId(Long coachId, Long trainId);
}
