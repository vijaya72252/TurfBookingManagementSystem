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
@RequestMapping
@RequiredArgsConstructor
public class CustomerController {

    private final TurfService turfService;
    private final SlotService slotService;
    private final BookingService bookingService;
    private final ReviewService reviewService;
    private final FavoriteService favoriteService;

    // --- Turf Endpoints ---
    @GetMapping("/turfs")
    public ResponseEntity<List<TurfDTO>> getAllActiveTurfs() {
        return ResponseEntity.ok(turfService.getAllActiveTurfs());
    }

    @GetMapping("/turfs/{id}")
    public ResponseEntity<TurfDTO> getTurfById(@PathVariable Long id) {
        return ResponseEntity.ok(turfService.getTurfById(id));
    }

    @GetMapping("/turfs/search")
    public ResponseEntity<List<TurfDTO>> searchTurfs(
            @RequestParam(required = false) String location,
            @RequestParam(required = false) Double maxPrice,
            @RequestParam(required = false) String pitchType,
            @RequestParam(required = false) String facility) {
        return ResponseEntity.ok(turfService.searchTurfs(location, maxPrice, pitchType, facility));
    }

    @GetMapping("/turfs/{id}/slots")
    public ResponseEntity<List<SlotDTO>> getAvailableSlots(
            @PathVariable Long id,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return ResponseEntity.ok(slotService.getAvailableSlotsByTurfAndDate(id, date));
    }

    // --- Booking Endpoints ---
    @PostMapping("/bookings")
    public ResponseEntity<BookingDTO> createBooking(
            @Valid @RequestBody BookingRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        BookingDTO booking = bookingService.createBooking(request, userDetails.getUsername());
        return new ResponseEntity<>(booking, HttpStatus.CREATED);
    }

    @GetMapping("/bookings/my")
    public ResponseEntity<List<BookingDTO>> getMyBookings(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(bookingService.getMyBookings(userDetails.getUsername()));
    }

    @PutMapping("/bookings/{id}/cancel")
    public ResponseEntity<BookingDTO> cancelBooking(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(bookingService.cancelBooking(id, userDetails.getUsername()));
    }

    // --- Review Endpoints ---
    @PostMapping("/reviews")
    public ResponseEntity<ReviewDTO> addReview(
            @Valid @RequestBody ReviewDTO reviewDTO,
            @AuthenticationPrincipal UserDetails userDetails) {
        ReviewDTO review = reviewService.addReview(reviewDTO, userDetails.getUsername());
        return new ResponseEntity<>(review, HttpStatus.CREATED);
    }

    @PutMapping("/reviews/{id}")
    public ResponseEntity<ReviewDTO> updateReview(
            @PathVariable Long id,
            @Valid @RequestBody ReviewDTO reviewDTO,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(reviewService.updateReview(id, reviewDTO, userDetails.getUsername()));
    }

    @DeleteMapping("/reviews/{id}")
    public ResponseEntity<Map<String, String>> deleteReview(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {
        reviewService.deleteReview(id, userDetails.getUsername());
        Map<String, String> response = new HashMap<>();
        response.put("message", "Review deleted successfully.");
        return ResponseEntity.ok(response);
    }

    @GetMapping("/reviews/turf/{turfId}")
    public ResponseEntity<List<ReviewDTO>> getTurfReviews(@PathVariable Long turfId) {
        return ResponseEntity.ok(reviewService.getReviewsByTurf(turfId));
    }

    // --- Favorite Endpoints ---
    @PostMapping("/favorites/{turfId}")
    public ResponseEntity<Map<String, String>> addFavorite(
            @PathVariable Long turfId,
            @AuthenticationPrincipal UserDetails userDetails) {
        favoriteService.addFavorite(turfId, userDetails.getUsername());
        Map<String, String> response = new HashMap<>();
        response.put("message", "Turf added to favorites.");
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/favorites/{turfId}")
    public ResponseEntity<Map<String, String>> removeFavorite(
            @PathVariable Long turfId,
            @AuthenticationPrincipal UserDetails userDetails) {
        favoriteService.removeFavorite(turfId, userDetails.getUsername());
        Map<String, String> response = new HashMap<>();
        response.put("message", "Turf removed from favorites.");
        return ResponseEntity.ok(response);
    }

    @GetMapping("/favorites/my")
    public ResponseEntity<List<TurfDTO>> getMyFavorites(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(favoriteService.getFavoriteTurfs(userDetails.getUsername()));
    }
}
