package com.turf.management.service;

import com.turf.management.dto.ReviewDTO;
import java.util.List;

public interface ReviewService {
    ReviewDTO addReview(ReviewDTO reviewDTO, String customerEmail);
    ReviewDTO updateReview(Long id, ReviewDTO reviewDTO, String customerEmail);
    void deleteReview(Long id, String customerEmail);
    List<ReviewDTO> getReviewsByTurf(Long turfId);
}
