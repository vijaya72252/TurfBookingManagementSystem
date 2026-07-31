package com.turf.management.dto;

import lombok.*;

import java.util.List;
import java.util.Map;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OwnerDashboardStats {
    private double totalRevenue;
    private long todaysBookings;
    private double monthlyEarnings;
    private double occupancyPercentage;
    private String mostBookedTurf;
    private long totalBookings;
    private List<Map<String, Object>> monthlyRevenue; // List of mappings like {"month": "July", "revenue": 5000.0}
}
