package com.turf.management.dto;

import lombok.*;

import java.util.List;
import java.util.Map;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AdminDashboardStats {
    private long totalBookings;
    private double totalRevenue;
    private long totalUsers;
    private long totalOwners;
    private long totalTurfs;
    private String mostBookedTurf;
    private List<Map<String, Object>> monthlyRevenue; // List of mappings like {"month": "July", "revenue": 5000.0}
}
