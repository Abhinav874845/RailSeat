package com.railseat.dto;

import com.railseat.entity.OperationalStatus;
import jakarta.validation.constraints.NotNull;

public record ToggleBerthStatusRequest(
        @NotNull(message = "Operational status is required")
        OperationalStatus operationalStatus
) {}
