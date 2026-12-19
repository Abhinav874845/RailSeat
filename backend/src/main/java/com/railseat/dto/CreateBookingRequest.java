package com.railseat.dto;

import com.railseat.entity.PaymentMethod;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.util.List;

public record CreateBookingRequest(
        @NotNull(message = "Train ID is required")
        Long trainId,

        @NotNull(message = "Coach ID is required")
        Long coachId,

        @NotNull(message = "Journey date is required")
        LocalDate journeyDate,

        @NotBlank(message = "Origin station code is required")
        String fromStationCode,

        @NotBlank(message = "Destination station code is required")
        String toStationCode,

        String lockToken,

        @NotBlank(message = "Contact email is required")
        @Email(message = "Enter a valid contact email")
        String contactEmail,

        @NotBlank(message = "Contact phone is required")
        @Pattern(regexp = "^[0-9]{10}$", message = "Contact phone must be 10 digits")
        String contactPhone,

        @NotNull(message = "Payment method is required")
        PaymentMethod paymentMethod,

        boolean simulatePaymentFailure,

        @NotEmpty(message = "At least one passenger is required")
        @Size(max = 6, message = "Maximum 6 passengers allowed per booking")
        @Valid
        List<PassengerInputDto> passengers
) {}
