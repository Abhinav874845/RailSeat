package com.railseat.dto;

import com.railseat.entity.BerthType;
import com.railseat.entity.Gender;
import com.railseat.entity.PassengerStatus;
import java.math.BigDecimal;

public record BookingPassengerDto(
        Long id,
        Long berthId,
        Integer berthNumber,
        String berthLabel,
        BerthType berthType,
        String passengerName,
        Integer age,
        Gender gender,
        BigDecimal fare,
        PassengerStatus passengerStatus
) {}
