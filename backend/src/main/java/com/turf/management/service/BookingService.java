package com.turf.management.service;

import com.turf.management.dto.BookingDTO;
import com.turf.management.dto.BookingRequest;

import java.util.List;

public interface BookingService {
    BookingDTO createBooking(BookingRequest request, String customerEmail);
    List<BookingDTO> getMyBookings(String customerEmail);
    BookingDTO cancelBooking(Long bookingId, String userEmail);
    List<BookingDTO> getOwnerBookings(String ownerEmail);
    BookingDTO approveBooking(Long bookingId, String ownerEmail);
    BookingDTO rejectBooking(Long bookingId, String ownerEmail);
    List<BookingDTO> getAllBookingsForAdmin();
}
