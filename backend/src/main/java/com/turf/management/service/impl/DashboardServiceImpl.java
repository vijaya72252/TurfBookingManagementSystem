package com.turf.management.service.impl;

import com.turf.management.dto.AdminDashboardStats;
import com.turf.management.dto.OwnerDashboardStats;
import com.turf.management.entity.Booking;
import com.turf.management.entity.Slot;
import com.turf.management.entity.Turf;
import com.turf.management.entity.User;
import com.turf.management.exception.ResourceNotFoundException;
import com.turf.management.repository.BookingRepository;
import com.turf.management.repository.SlotRepository;
import com.turf.management.repository.TurfRepository;
import com.turf.management.repository.UserRepository;
import com.turf.management.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DashboardServiceImpl implements DashboardService {

    private final BookingRepository bookingRepository;
    private final UserRepository userRepository;
    private final TurfRepository turfRepository;
    private final SlotRepository slotRepository;

    @Override
    @Transactional(readOnly = true)
    public AdminDashboardStats getAdminDashboardStats() {
        long totalBookings = bookingRepository.countSuccessfulBookings();
        Double totalRev = bookingRepository.calculateTotalRevenue();
        double totalRevenue = totalRev != null ? totalRev : 0.0;

        long totalUsers = userRepository.findAllByRole(User.Role.CUSTOMER).size();
        long totalOwners = userRepository.findAllByRole(User.Role.TURF_OWNER).size();
        long totalTurfs = turfRepository.count();

        String mostBookedTurf = "N/A";
        List<Object[]> popularTurfs = bookingRepository.findMostBookedTurfs();
        if (popularTurfs != null && !popularTurfs.isEmpty()) {
            mostBookedTurf = (String) popularTurfs.get(0)[0];
        }

        List<Map<String, Object>> monthlyRevList = new ArrayList<>();
        List<Object[]> monthlyStats = bookingRepository.getMonthlyRevenueStats();
        if (monthlyStats != null) {
            for (Object[] row : monthlyStats) {
                Map<String, Object> map = new HashMap<>();
                map.put("month", row[0]);
                map.put("revenue", row[1] != null ? row[1] : 0.0);
                monthlyRevList.add(map);
            }
        }

        return AdminDashboardStats.builder()
                .totalBookings(totalBookings)
                .totalRevenue(totalRevenue)
                .totalUsers(totalUsers)
                .totalOwners(totalOwners)
                .totalTurfs(totalTurfs)
                .mostBookedTurf(mostBookedTurf)
                .monthlyRevenue(monthlyRevList)
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public OwnerDashboardStats getOwnerDashboardStats(String ownerEmail) {
        User owner = userRepository.findByEmail(ownerEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Owner not found"));

        Double totalRev = bookingRepository.calculateRevenueByOwnerId(owner.getId());
        double totalRevenue = totalRev != null ? totalRev : 0.0;

        long totalBookings = bookingRepository.countBookingsByOwnerId(owner.getId());

        // Count today's bookings
        List<Booking> bookings = bookingRepository.findAllByOwnerId(owner.getId());
        long todaysBookings = bookings.stream()
                .filter(b -> b.getBookingDate().equals(LocalDate.now()) && 
                             (b.getBookingStatus() == Booking.BookingStatus.CONFIRMED || 
                              b.getBookingStatus() == Booking.BookingStatus.COMPLETED))
                .count();

        // Calculate current month's earnings
        double monthlyEarnings = bookings.stream()
                .filter(b -> b.getBookingDate().getMonth() == LocalDate.now().getMonth() &&
                             b.getBookingDate().getYear() == LocalDate.now().getYear() &&
                             (b.getBookingStatus() == Booking.BookingStatus.CONFIRMED || 
                              b.getBookingStatus() == Booking.BookingStatus.COMPLETED))
                .mapToDouble(Booking::getAmount)
                .sum();

        // Occupancy Percentage
        List<Turf> ownerTurfs = turfRepository.findAllByOwner(owner);
        long totalSlots = 0;
        long bookedSlots = 0;

        for (Turf turf : ownerTurfs) {
            List<Slot> slots = slotRepository.findAllByTurfId(turf.getId());
            totalSlots += slots.size();
            bookedSlots += slots.stream().filter(s -> !s.getAvailable()).count();
        }

        double occupancyPercentage = totalSlots > 0 ? ((double) bookedSlots / totalSlots) * 100 : 0.0;

        // Most Booked Turf
        String mostBookedTurf = "N/A";
        List<Object[]> popularTurfs = bookingRepository.findMostBookedTurfsByOwnerId(owner.getId());
        if (popularTurfs != null && !popularTurfs.isEmpty()) {
            mostBookedTurf = (String) popularTurfs.get(0)[0];
        }

        // Monthly Revenue Trend
        List<Map<String, Object>> monthlyRevList = new ArrayList<>();
        List<Object[]> monthlyStats = bookingRepository.getMonthlyRevenueStatsByOwnerId(owner.getId());
        if (monthlyStats != null) {
            for (Object[] row : monthlyStats) {
                Map<String, Object> map = new HashMap<>();
                map.put("month", row[0]);
                map.put("revenue", row[1] != null ? row[1] : 0.0);
                monthlyRevList.add(map);
            }
        }

        return OwnerDashboardStats.builder()
                .totalRevenue(totalRevenue)
                .todaysBookings(todaysBookings)
                .monthlyEarnings(monthlyEarnings)
                .occupancyPercentage(Math.round(occupancyPercentage * 100.0) / 100.0)
                .mostBookedTurf(mostBookedTurf)
                .totalBookings(totalBookings)
                .monthlyRevenue(monthlyRevList)
                .build();
    }
}
