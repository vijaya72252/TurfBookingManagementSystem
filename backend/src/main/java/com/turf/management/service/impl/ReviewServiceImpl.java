package com.turf.management.service.impl;

import com.turf.management.dto.ReviewDTO;
import com.turf.management.entity.Booking;
import com.turf.management.entity.Review;
import com.turf.management.entity.Turf;
import com.turf.management.entity.User;
import com.turf.management.exception.BadRequestException;
import com.turf.management.exception.ResourceNotFoundException;
import com.turf.management.mapper.EntityMapper;
import com.turf.management.repository.BookingRepository;
import com.turf.management.repository.ReviewRepository;
import com.turf.management.repository.TurfRepository;
import com.turf.management.repository.UserRepository;
import com.turf.management.service.ReviewService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ReviewServiceImpl implements ReviewService {

    private final ReviewRepository reviewRepository;
    private final UserRepository userRepository;
    private final TurfRepository turfRepository;
    private final BookingRepository bookingRepository;

    @Override
    @Transactional
    public ReviewDTO addReview(ReviewDTO reviewDTO, String customerEmail) {
        User customer = userRepository.findByEmail(customerEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found"));

        Turf turf = turfRepository.findById(reviewDTO.getTurfId())
                .orElseThrow(() -> new ResourceNotFoundException("Turf not found"));

        // Check business rule: Customers can review only after completing a booking
        boolean hasCompleted = bookingRepository.existsByCustomerIdAndTurfIdAndBookingStatus(
                customer.getId(), turf.getId(), Booking.BookingStatus.COMPLETED);

        if (!hasCompleted) {
            // Also check for CONFIRMED bookings that are in the past
            List<Booking> bookings = bookingRepository.findAllByCustomerIdOrderByCreatedAtDesc(customer.getId());
            hasCompleted = bookings.stream().anyMatch(b ->
                    b.getTurf().getId().equals(turf.getId()) &&
                    (b.getBookingStatus() == Booking.BookingStatus.CONFIRMED || b.getBookingStatus() == Booking.BookingStatus.COMPLETED) &&
                    b.getSlot().getDate().isBefore(LocalDate.now())
            );
        }

        if (!hasCompleted) {
            throw new BadRequestException("You can only review a turf after completing at least one booking.");
        }

        Review review = Review.builder()
                .customer(customer)
                .turf(turf)
                .rating(reviewDTO.getRating())
                .comment(reviewDTO.getComment())
                .build();

        Review saved = reviewRepository.save(review);
        return EntityMapper.toReviewDTO(saved);
    }

    @Override
    @Transactional
    public ReviewDTO updateReview(Long id, ReviewDTO reviewDTO, String customerEmail) {
        Review review = reviewRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Review not found"));

        if (!review.getCustomer().getEmail().equals(customerEmail)) {
            throw new BadRequestException("You can only edit your own reviews.");
        }

        review.setRating(reviewDTO.getRating());
        review.setComment(reviewDTO.getComment());
        
        Review saved = reviewRepository.save(review);
        return EntityMapper.toReviewDTO(saved);
    }

    @Override
    @Transactional
    public void deleteReview(Long id, String customerEmail) {
        Review review = reviewRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Review not found"));

        // Allow reviewer or Admin to delete
        User user = userRepository.findByEmail(customerEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        boolean isReviewer = review.getCustomer().getEmail().equals(customerEmail);
        boolean isAdmin = user.getRole() == User.Role.ADMIN;

        if (!isReviewer && !isAdmin) {
            throw new BadRequestException("You are not authorized to delete this review.");
        }

        reviewRepository.delete(review);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ReviewDTO> getReviewsByTurf(Long turfId) {
        return reviewRepository.findAllByTurfId(turfId).stream()
                .map(EntityMapper::toReviewDTO)
                .collect(Collectors.toList());
    }
}
