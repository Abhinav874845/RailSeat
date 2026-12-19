package com.railseat.dto;

public record AuthResponse(
        String token,
        UserSummaryDto user
) {}
