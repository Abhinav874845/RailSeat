package com.railseat.dto;

public record StationDto(
        Long id,
        String code,
        String name,
        String city,
        String state
) {}
