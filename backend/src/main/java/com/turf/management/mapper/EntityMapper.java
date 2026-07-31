package com.turf.management.mapper;

import com.turf.management.dto.*;
import com.turf.management.entity.*;

import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

public class EntityMapper {

    public static UserDTO toUserDTO(User user) {
        if (user == null) return null;
        return UserDTO.builder()
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .phone(user.getPhone())
                .role(user.getRole())
                .status(user.getStatus())
                .createdAt(user.getCreatedAt())
                .build();
    }

    public static TurfDTO toTurfDTO(Turf turf, Double averageRating) {
        if (turf == null) return null;

        List<String> facilitiesList = Collections.emptyList();
        if (turf.getFacilities() != null && !turf.getFacilities().trim().isEmpty()) {
            facilitiesList = Arrays.stream(turf.getFacilities().split(","))
                    .map(String::trim)
                    .collect(Collectors.toList());
        }

        List<String> imagesList = Collections.emptyList();
        if (turf.getImages() != null && !turf.getImages().trim().isEmpty()) {
            imagesList = Arrays.stream(turf.getImages().split(","))
                    .map(String::trim)
                    .collect(Collectors.toList());
        }

        return TurfDTO.builder()
                .id(turf.getId())
                .ownerId(turf.getOwner().getId())
                .ownerName(turf.getOwner().getName())
                .name(turf.getName())
                .description(turf.getDescription())
                .address(turf.getAddress())
                .city(turf.getCity())
                .state(turf.getState())
                .pricePerHour(turf.getPricePerHour())
                .groundSize(turf.getGroundSize())
                .pitchType(turf.getPitchType())
                .facilities(facilitiesList)
                .images(imagesList)
                .status(turf.getStatus())
                .averageRating(averageRating != null ? averageRating : 0.0)
                .createdAt(turf.getCreatedAt())
                .build();
    }

    public static SlotDTO toSlotDTO(Slot slot) {
        if (slot == null) return null;
        return SlotDTO.builder()
                .id(slot.getId())
                .turfId(slot.getTurf().getId())
                .turfName(slot.getTurf().getName())
                .date(slot.getDate())
                .startTime(slot.getStartTime())
                .endTime(slot.getEndTime())
                .available(slot.getAvailable())
                .build();
    }

    public static BookingDTO toBookingDTO(Booking booking, Payment payment) {
        if (booking == null) return null;
        BookingDTO dto = BookingDTO.builder()
                .id(booking.getId())
                .customerId(booking.getCustomer().getId())
                .customerName(booking.getCustomer().getName())
                .customerPhone(booking.getCustomer().getPhone())
                .customerEmail(booking.getCustomer().getEmail())
                .turfId(booking.getTurf().getId())
                .turfName(booking.getTurf().getName())
                .turfCity(booking.getTurf().getCity())
                .slotId(booking.getSlot().getId())
                .date(booking.getSlot().getDate())
                .startTime(booking.getSlot().getStartTime())
                .endTime(booking.getSlot().getEndTime())
                .bookingDate(booking.getBookingDate())
                .amount(booking.getAmount())
                .bookingStatus(booking.getBookingStatus())
                .createdAt(booking.getCreatedAt())
                .build();

        if (payment != null) {
            dto.setTransactionId(payment.getTransactionId());
            dto.setPaymentStatus(payment.getPaymentStatus().name());
        }

        return dto;
    }

    public static ReviewDTO toReviewDTO(Review review) {
        if (review == null) return null;
        return ReviewDTO.builder()
                .id(review.getId())
                .customerId(review.getCustomer().getId())
                .customerName(review.getCustomer().getName())
                .turfId(review.getTurf().getId())
                .turfName(review.getTurf().getName())
                .rating(review.getRating())
                .comment(review.getComment())
                .createdAt(review.getCreatedAt())
                .build();
    }
}
