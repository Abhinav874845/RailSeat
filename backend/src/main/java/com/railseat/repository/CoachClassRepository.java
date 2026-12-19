package com.railseat.repository;

import com.railseat.entity.CoachClass;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface CoachClassRepository extends JpaRepository<CoachClass, Long> {
    Optional<CoachClass> findByCodeIgnoreCase(String code);
}
