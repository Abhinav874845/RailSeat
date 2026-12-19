package com.railseat.controller;

import com.railseat.dto.StationDto;
import com.railseat.service.StationService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/stations")
public class StationController {

    private final StationService stationService;

    public StationController(StationService stationService) {
        this.stationService = stationService;
    }

    @GetMapping
    public ResponseEntity<List<StationDto>> listStations(@RequestParam(value = "q", required = false) String query) {
        return ResponseEntity.ok(stationService.listStations(query));
    }
}
