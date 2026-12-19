package com.railseat.dto;

import com.railseat.entity.BerthType;
import java.math.BigDecimal;

public record BerthSeatDto(
        Long berthId,
        Integer berthNumber,
        String berthLabel,
        BerthType berthType,
        Integer bayNumber,
        Integer positionInBay,
        boolean window,
        BerthStatus status,
        BigDecimal fare,
        boolean lockedByMe
) {}
