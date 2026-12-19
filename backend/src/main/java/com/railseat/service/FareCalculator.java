package com.railseat.service;

import com.railseat.entity.CoachClass;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.math.RoundingMode;

@Component
public class FareCalculator {

    public BigDecimal calculateFare(CoachClass coachClass, int distanceKm) {
        int effectiveDistance = Math.max(distanceKm, 1);
        BigDecimal computed = coachClass.getBaseFarePerKm()
                .multiply(BigDecimal.valueOf(effectiveDistance))
                .setScale(2, RoundingMode.HALF_UP);
        return computed.max(coachClass.getMinFare()).setScale(2, RoundingMode.HALF_UP);
    }
}
