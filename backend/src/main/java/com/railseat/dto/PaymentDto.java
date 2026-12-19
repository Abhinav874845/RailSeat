package com.railseat.dto;

import com.railseat.entity.PaymentMethod;
import com.railseat.entity.PaymentStatus;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public record PaymentDto(
        String transactionRef,
        PaymentMethod paymentMethod,
        BigDecimal amount,
        PaymentStatus paymentStatus,
        LocalDateTime paidAt
) {}
