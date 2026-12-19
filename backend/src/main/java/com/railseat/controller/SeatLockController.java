package com.railseat.controller;

import com.railseat.dto.SeatLockRequest;
import com.railseat.dto.SeatLockResponse;
import com.railseat.security.CustomUserPrincipal;
import com.railseat.service.SeatLockService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/seat-locks")
public class SeatLockController {

    private final SeatLockService seatLockService;

    public SeatLockController(SeatLockService seatLockService) {
        this.seatLockService = seatLockService;
    }

    @PostMapping
    public ResponseEntity<SeatLockResponse> lockBerths(
            @Valid @RequestBody SeatLockRequest request,
            @AuthenticationPrincipal CustomUserPrincipal principal) {
        return ResponseEntity.ok(seatLockService.lockBerths(request, principal.getId()));
    }

    @DeleteMapping("/{lockToken}")
    public ResponseEntity<Void> releaseLocks(
            @PathVariable String lockToken,
            @AuthenticationPrincipal CustomUserPrincipal principal) {
        seatLockService.releaseLocks(lockToken, principal.getId());
        return ResponseEntity.noContent().build();
    }
}
