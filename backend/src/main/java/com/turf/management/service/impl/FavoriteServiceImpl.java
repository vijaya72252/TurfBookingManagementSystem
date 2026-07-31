package com.turf.management.service.impl;

import com.turf.management.dto.TurfDTO;
import com.turf.management.entity.Favorite;
import com.turf.management.entity.Turf;
import com.turf.management.entity.User;
import com.turf.management.exception.BadRequestException;
import com.turf.management.exception.ResourceNotFoundException;
import com.turf.management.mapper.EntityMapper;
import com.turf.management.repository.FavoriteRepository;
import com.turf.management.repository.ReviewRepository;
import com.turf.management.repository.TurfRepository;
import com.turf.management.repository.UserRepository;
import com.turf.management.service.FavoriteService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class FavoriteServiceImpl implements FavoriteService {

    private final FavoriteRepository favoriteRepository;
    private final UserRepository userRepository;
    private final TurfRepository turfRepository;
    private final ReviewRepository reviewRepository;

    @Override
    @Transactional
    public void addFavorite(Long turfId, String customerEmail) {
        User customer = userRepository.findByEmail(customerEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found"));

        Turf turf = turfRepository.findById(turfId)
                .orElseThrow(() -> new ResourceNotFoundException("Turf not found"));

        if (favoriteRepository.existsByCustomerIdAndTurfId(customer.getId(), turfId)) {
            throw new BadRequestException("Turf is already in your favorites.");
        }

        Favorite favorite = Favorite.builder()
                .customer(customer)
                .turf(turf)
                .build();

        favoriteRepository.save(favorite);
    }

    @Override
    @Transactional
    public void removeFavorite(Long turfId, String customerEmail) {
        User customer = userRepository.findByEmail(customerEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found"));

        Favorite favorite = favoriteRepository.findByCustomerIdAndTurfId(customer.getId(), turfId)
                .orElseThrow(() -> new ResourceNotFoundException("Favorite item not found"));

        favoriteRepository.delete(favorite);
    }

    @Override
    @Transactional(readOnly = true)
    public List<TurfDTO> getFavoriteTurfs(String customerEmail) {
        User customer = userRepository.findByEmail(customerEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found"));

        return favoriteRepository.findAllByCustomerId(customer.getId()).stream()
                .map(favorite -> {
                    Turf turf = favorite.getTurf();
                    Double avgRating = reviewRepository.getAverageRatingForTurf(turf.getId());
                    return EntityMapper.toTurfDTO(turf, avgRating);
                })
                .collect(Collectors.toList());
    }
}
