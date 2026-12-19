package com.railseat;

import com.railseat.entity.CoachClass;
import com.railseat.service.FareCalculator;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;

import static org.junit.jupiter.api.Assertions.assertEquals;

class FareCalculatorTest {

    private final FareCalculator calculator = new FareCalculator();

    @Test
    void respectsMinimumFareForShortSegments() {
        CoachClass threeAc = new CoachClass();
        threeAc.setCode("3A");
        threeAc.setBaseFarePerKm(new BigDecimal("1.55"));
        threeAc.setMinFare(new BigDecimal("480.00"));

        BigDecimal fare = calculator.calculateFare(threeAc, 100);
        assertEquals(new BigDecimal("480.00"), fare);
    }

    @Test
    void computesDistanceFareWhenAboveMinimum() {
        CoachClass threeAc = new CoachClass();
        threeAc.setCode("3A");
        threeAc.setBaseFarePerKm(new BigDecimal("1.55"));
        threeAc.setMinFare(new BigDecimal("480.00"));

        BigDecimal fare = calculator.calculateFare(threeAc, 1386);
        assertEquals(new BigDecimal("2148.30"), fare);
    }
}
