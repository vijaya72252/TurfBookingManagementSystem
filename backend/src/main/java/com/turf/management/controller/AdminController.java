package com.turf.management.controller;

import com.turf.management.dto.*;
import com.turf.management.entity.User;
import com.turf.management.service.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;
    private final TurfService turfService;
    private final BookingService bookingService;
    private final DashboardService dashboardService;

    @GetMapping("/users")
    public ResponseEntity<List<UserDTO>> getAllUsers() {
        return ResponseEntity.ok(adminService.getUsersByRole(User.Role.CUSTOMER));
    }

    @GetMapping("/owners")
    public ResponseEntity<List<UserDTO>> getAllOwners() {
        return ResponseEntity.ok(adminService.getUsersByRole(User.Role.TURF_OWNER));
    }

    @PutMapping("/owners/{id}/approve")
    public ResponseEntity<UserDTO> approveOwner(@PathVariable Long id) {
        return ResponseEntity.ok(adminService.approveOwner(id));
    }

    @PutMapping("/users/{id}/status")
    public ResponseEntity<UserDTO> updateUserStatus(
            @PathVariable Long id,
            @RequestParam User.UserStatus status) {
        return ResponseEntity.ok(adminService.updateUserStatus(id, status));
    }

    @GetMapping("/turfs")
    public ResponseEntity<List<TurfDTO>> getAllTurfs() {
        return ResponseEntity.ok(turfService.getAllTurfsForAdmin());
    }

    @DeleteMapping("/turfs/{id}")
    public ResponseEntity<Map<String, String>> deleteTurf(@PathVariable Long id) {
        turfService.deleteTurfByAdmin(id);
        Map<String, String> response = new HashMap<>();
        response.put("message", "Turf deleted by admin.");
        return ResponseEntity.ok(response);
    }

    @GetMapping("/bookings")
    public ResponseEntity<List<BookingDTO>> getAllBookings() {
        return ResponseEntity.ok(bookingService.getAllBookingsForAdmin());
    }

    @GetMapping("/dashboard")
    public ResponseEntity<AdminDashboardStats> getDashboardStats() {
        return ResponseEntity.ok(dashboardService.getAdminDashboardStats());
    }
}
