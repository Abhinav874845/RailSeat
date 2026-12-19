package com.railseat.controller;

import com.railseat.dto.AdminDashboardStatsDto;
import com.railseat.dto.BookingResponseDto;
import com.railseat.dto.ToggleBerthStatusRequest;
import com.railseat.dto.TrainDetailDto;
import com.railseat.service.AdminService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/stats")
    public ResponseEntity<AdminDashboardStatsDto> getStats() {
        return ResponseEntity.ok(adminService.getStats());
    }

    @GetMapping("/trains")
    public ResponseEntity<List<TrainDetailDto>> getAllTrains() {
        return ResponseEntity.ok(adminService.getAllTrains());
    }

    @PatchMapping("/trains/{trainId}/active")
    public ResponseEntity<TrainDetailDto> toggleTrainActive(
            @PathVariable Long trainId,
            @RequestParam boolean active) {
        return ResponseEntity.ok(adminService.toggleTrainActive(trainId, active));
    }

    @GetMapping("/bookings")
    public ResponseEntity<List<BookingResponseDto>> getAllBookings() {
        return ResponseEntity.ok(adminService.getAllBookings());
    }

    @PatchMapping("/berths/{berthId}/status")
    public ResponseEntity<Void> updateBerthStatus(
            @PathVariable Long berthId,
            @Valid @RequestBody ToggleBerthStatusRequest request) {
        adminService.updateBerthStatus(berthId, request.operationalStatus());
        return ResponseEntity.noContent().build();
    }
}
