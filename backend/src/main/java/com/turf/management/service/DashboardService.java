package com.turf.management.service;

import com.turf.management.dto.AdminDashboardStats;
import com.turf.management.dto.OwnerDashboardStats;

public interface DashboardService {
    AdminDashboardStats getAdminDashboardStats();
    OwnerDashboardStats getOwnerDashboardStats(String ownerEmail);
}
