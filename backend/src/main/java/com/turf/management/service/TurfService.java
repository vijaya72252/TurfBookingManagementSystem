package com.turf.management.service;

import com.turf.management.dto.TurfDTO;
import java.util.List;

public interface TurfService {
    // Customer
    List<TurfDTO> getAllActiveTurfs();
    TurfDTO getTurfById(Long id);
    List<TurfDTO> searchTurfs(String location, Double maxPrice, String pitchType, String facility);

    // Owner
    List<TurfDTO> getOwnerTurfs(String ownerEmail);
    TurfDTO createTurf(TurfDTO turfDTO, String ownerEmail);
    TurfDTO updateTurf(Long id, TurfDTO turfDTO, String ownerEmail);
    void deleteTurf(Long id, String ownerEmail);

    // Admin
    List<TurfDTO> getAllTurfsForAdmin();
    void deleteTurfByAdmin(Long id);
}
