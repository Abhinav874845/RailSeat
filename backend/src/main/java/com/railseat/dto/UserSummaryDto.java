package com.railseat.dto;

import com.railseat.entity.Role;

public record UserSummaryDto(
        Long id,
        String fullName,
        String email,
        String phone,
        Role role
) {}
