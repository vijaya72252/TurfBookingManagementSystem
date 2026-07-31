package com.turf.management.dto;

import com.turf.management.entity.Booking;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BookingDTO {
    private Long id;
    private Long customerId;
    private String customerName;
    private String customerPhone;
    private String customerEmail;
    private Long turfId;
    private String turfName;
    private String turfCity;
    private Long slotId;
    private LocalDate date;
    private LocalTime startTime;
    private LocalTime endTime;
    private LocalDate bookingDate;
    private Double amount;
    private Booking.BookingStatus bookingStatus;
    private LocalDateTime createdAt;
    
    // Optional Payment details
    private String transactionId;
    private String paymentStatus;
}
