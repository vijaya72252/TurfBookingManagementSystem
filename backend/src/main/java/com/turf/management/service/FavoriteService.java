package com.turf.management.service;

import com.turf.management.dto.TurfDTO;
import java.util.List;

public interface FavoriteService {
    void addFavorite(Long turfId, String customerEmail);
    void removeFavorite(Long turfId, String customerEmail);
    List<TurfDTO> getFavoriteTurfs(String customerEmail);
}
