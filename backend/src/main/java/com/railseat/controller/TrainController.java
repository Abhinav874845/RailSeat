package com.railseat.controller;

import com.railseat.dto.*;
import com.railseat.security.CustomUserPrincipal;
import com.railseat.service.SeatAvailabilityService;
import com.railseat.service.TrainSearchService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/trains")
public class TrainController {

    private final TrainSearchService trainSearchService;
    private final SeatAvailabilityService seatAvailabilityService;

    public TrainController(TrainSearchService trainSearchService,
                           SeatAvailabilityService seatAvailabilityService) {
        this.trainSearchService = trainSearchService;
        this.seatAvailabilityService = seatAvailabilityService;
    }

    @GetMapping("/search")
    public ResponseEntity<List<TrainSearchResultDto>> searchTrains(
            @RequestParam String from,
            @RequestParam String to,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return ResponseEntity.ok(trainSearchService.searchTrains(from, to, date));
    }

    @GetMapping("/{trainId}")
    public ResponseEntity<TrainDetailDto> getTrainDetail(@PathVariable Long trainId) {
        return ResponseEntity.ok(trainSearchService.getTrainDetail(trainId));
    }

    @GetMapping("/{trainId}/coaches")
    public ResponseEntity<List<CoachSummaryDto>> getCoaches(
            @PathVariable Long trainId,
            @RequestParam(required = false) String classCode,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam String from,
            @RequestParam String to) {
        return ResponseEntity.ok(seatAvailabilityService.getCoachesForTrain(trainId, classCode, date, from, to));
    }

    @GetMapping("/{trainId}/coaches/{coachId}/seats")
    public ResponseEntity<CoachSeatMapDto> getCoachSeatMap(
            @PathVariable Long trainId,
            @PathVariable Long coachId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam String from,
            @RequestParam String to,
            @AuthenticationPrincipal CustomUserPrincipal principal) {
        Long currentUserId = principal != null ? principal.getId() : null;
        return ResponseEntity.ok(
                seatAvailabilityService.getCoachSeatMap(trainId, coachId, date, from, to, currentUserId)
        );
    }
}
