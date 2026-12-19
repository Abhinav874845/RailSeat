package com.railseat.controller;

import com.railseat.dto.BookingResponseDto;
import com.railseat.dto.CreateBookingRequest;
import com.railseat.entity.Role;
import com.railseat.security.CustomUserPrincipal;
import com.railseat.service.BookingService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @PostMapping
    public ResponseEntity<BookingResponseDto> createBooking(
            @Valid @RequestBody CreateBookingRequest request,
            @AuthenticationPrincipal CustomUserPrincipal principal) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(bookingService.createBooking(request, principal.getId()));
    }

    @GetMapping("/my")
    public ResponseEntity<List<BookingResponseDto>> getMyBookings(
            @AuthenticationPrincipal CustomUserPrincipal principal) {
        return ResponseEntity.ok(bookingService.getMyBookings(principal.getId()));
    }

    @GetMapping("/pnr/{pnr}")
    public ResponseEntity<BookingResponseDto> getByPnr(@PathVariable String pnr) {
        return ResponseEntity.ok(bookingService.getBookingByPnr(pnr));
    }

    @PostMapping("/{pnr}/cancel")
    public ResponseEntity<BookingResponseDto> cancelBooking(
            @PathVariable String pnr,
            @AuthenticationPrincipal CustomUserPrincipal principal) {
        boolean isAdmin = principal.getRole() == Role.ADMIN;
        return ResponseEntity.ok(bookingService.cancelBooking(pnr, principal.getId(), isAdmin));
    }
}
