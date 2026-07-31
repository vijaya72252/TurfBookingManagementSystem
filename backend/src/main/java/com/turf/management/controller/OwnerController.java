package com.turf.management.controller;

import com.turf.management.dto.*;
import com.turf.management.service.*;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/owner")
@RequiredArgsConstructor
public class OwnerController {

    private final TurfService turfService;
    private final SlotService slotService;
    private final BookingService bookingService;
    private final DashboardService dashboardService;

    // --- Turf Management ---
    @PostMapping("/turfs")
    public ResponseEntity<TurfDTO> createTurf(
            @Valid @RequestBody TurfDTO turfDTO,
            @AuthenticationPrincipal UserDetails userDetails) {
        TurfDTO created = turfService.createTurf(turfDTO, userDetails.getUsername());
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    @PutMapping("/turfs/{id}")
    public ResponseEntity<TurfDTO> updateTurf(
            @PathVariable Long id,
            @Valid @RequestBody TurfDTO turfDTO,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(turfService.updateTurf(id, turfDTO, userDetails.getUsername()));
    }

    @DeleteMapping("/turfs/{id}")
    public ResponseEntity<Map<String, String>> deleteTurf(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {
        turfService.deleteTurf(id, userDetails.getUsername());
        Map<String, String> response = new HashMap<>();
        response.put("message", "Turf deleted successfully.");
        return ResponseEntity.ok(response);
    }

    @GetMapping("/turfs")
    public ResponseEntity<List<TurfDTO>> getMyTurfs(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(turfService.getOwnerTurfs(userDetails.getUsername()));
    }

    // --- Slot Management ---
    @PostMapping("/slots")
    public ResponseEntity<List<SlotDTO>> createBulkSlots(
            @Valid @RequestBody BulkSlotCreateRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        List<SlotDTO> slots = slotService.createBulkSlots(request, userDetails.getUsername());
        return new ResponseEntity<>(slots, HttpStatus.CREATED);
    }

    @PutMapping("/slots/{id}")
    public ResponseEntity<SlotDTO> updateSlot(
            @PathVariable Long id,
            @Valid @RequestBody SlotDTO slotDTO,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(slotService.updateSlot(id, slotDTO, userDetails.getUsername()));
    }

    @DeleteMapping("/slots/{id}")
    public ResponseEntity<Map<String, String>> deleteSlot(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {
        slotService.deleteSlot(id, userDetails.getUsername());
        Map<String, String> response = new HashMap<>();
        response.put("message", "Slot deleted successfully.");
        return ResponseEntity.ok(response);
    }

    @GetMapping("/slots")
    public ResponseEntity<List<SlotDTO>> getSlotsByTurfAndDate(
            @RequestParam Long turfId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(slotService.getSlotsByTurfAndDate(turfId, date, userDetails.getUsername()));
    }

    @PostMapping("/slots/block")
    public ResponseEntity<Map<String, String>> blockDate(
            @RequestParam Long turfId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @AuthenticationPrincipal UserDetails userDetails) {
        slotService.blockDate(turfId, date, userDetails.getUsername());
        Map<String, String> response = new HashMap<>();
        response.put("message", "Date blocked successfully.");
        return ResponseEntity.ok(response);
    }

    @PostMapping("/slots/holiday")
    public ResponseEntity<Map<String, String>> markHoliday(
            @RequestParam Long turfId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @AuthenticationPrincipal UserDetails userDetails) {
        slotService.markHoliday(turfId, date, userDetails.getUsername());
        Map<String, String> response = new HashMap<>();
        response.put("message", "Holiday marked successfully.");
        return ResponseEntity.ok(response);
    }

    // --- Bookings Management ---
    @GetMapping("/bookings")
    public ResponseEntity<List<BookingDTO>> getMyBookings(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(bookingService.getOwnerBookings(userDetails.getUsername()));
    }

    @PutMapping("/bookings/{id}/approve")
    public ResponseEntity<BookingDTO> approveBooking(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(bookingService.approveBooking(id, userDetails.getUsername()));
    }

    @PutMapping("/bookings/{id}/reject")
    public ResponseEntity<BookingDTO> rejectBooking(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(bookingService.rejectBooking(id, userDetails.getUsername()));
    }

    // --- Analytics Dashboard ---
    @GetMapping("/dashboard")
    public ResponseEntity<OwnerDashboardStats> getDashboardStats(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(dashboardService.getOwnerDashboardStats(userDetails.getUsername()));
    }
}
