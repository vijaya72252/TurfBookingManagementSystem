package com.turf.management.service.impl;

import com.turf.management.dto.BookingDTO;
import com.turf.management.dto.BookingRequest;
import com.turf.management.entity.*;
import com.turf.management.exception.BadRequestException;
import com.turf.management.exception.ResourceNotFoundException;
import com.turf.management.mapper.EntityMapper;
import com.turf.management.repository.*;
import com.turf.management.service.BookingService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class BookingServiceImpl implements BookingService {

    private final BookingRepository bookingRepository;
    private final UserRepository userRepository;
    private final TurfRepository turfRepository;
    private final SlotRepository slotRepository;
    private final PaymentRepository paymentRepository;

    @Override
    @Transactional
    public BookingDTO createBooking(BookingRequest request, String customerEmail) {
        User customer = userRepository.findByEmail(customerEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found"));

        Turf turf = turfRepository.findById(request.getTurfId())
                .orElseThrow(() -> new ResourceNotFoundException("Turf not found"));

        Slot slot = slotRepository.findById(request.getSlotId())
                .orElseThrow(() -> new ResourceNotFoundException("Slot not found"));

        if (!slot.getTurf().getId().equals(turf.getId())) {
            throw new BadRequestException("Selected slot does not belong to this turf.");
        }

        if (!slot.getAvailable()) {
            throw new BadRequestException("This slot is already booked.");
        }

        // Reserve slot
        slot.setAvailable(false);
        slotRepository.save(slot);

        // Create Booking (starts in PENDING status, awaiting owner approval)
        Booking booking = Booking.builder()
                .customer(customer)
                .turf(turf)
                .slot(slot)
                .bookingDate(slot.getDate())
                .amount(request.getAmount())
                .bookingStatus(Booking.BookingStatus.PENDING)
                .build();

        Booking savedBooking = bookingRepository.save(booking);

        // Create Payment
        Payment payment = Payment.builder()
                .booking(savedBooking)
                .amount(request.getAmount())
                .paymentStatus(Payment.PaymentStatus.SUCCESS) // Simulated payment success
                .transactionId(request.getTransactionId() != null ? request.getTransactionId() : "TXN-" + System.currentTimeMillis())
                .build();

        Payment savedPayment = paymentRepository.save(payment);

        return EntityMapper.toBookingDTO(savedBooking, savedPayment);
    }

    @Override
    @Transactional(readOnly = true)
    public List<BookingDTO> getMyBookings(String customerEmail) {
        User customer = userRepository.findByEmail(customerEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found"));
        
        return bookingRepository.findAllByCustomerIdOrderByCreatedAtDesc(customer.getId()).stream()
                .map(this::mapToBookingDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public BookingDTO cancelBooking(Long bookingId, String userEmail) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found"));

        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        // Allow customer who booked, turf owner who owns turf, or admin to cancel
        boolean isCustomer = booking.getCustomer().getId().equals(user.getId());
        boolean isOwner = booking.getTurf().getOwner().getId().equals(user.getId());
        boolean isAdmin = user.getRole() == User.Role.ADMIN;

        if (!isCustomer && !isOwner && !isAdmin) {
            throw new BadRequestException("You are not authorized to cancel this booking.");
        }

        if (booking.getBookingStatus() == Booking.BookingStatus.CANCELLED) {
            throw new BadRequestException("Booking is already cancelled.");
        }

        // Cancel booking
        booking.setBookingStatus(Booking.BookingStatus.CANCELLED);
        Booking saved = bookingRepository.save(booking);

        // Release slot
        Slot slot = booking.getSlot();
        slot.setAvailable(true);
        slotRepository.save(slot);

        // Handle payment update
        Optional<Payment> paymentOpt = paymentRepository.findByBookingId(bookingId);
        if (paymentOpt.isPresent()) {
            Payment payment = paymentOpt.get();
            payment.setPaymentStatus(Payment.PaymentStatus.FAILED);
            paymentRepository.save(payment);
        }

        return mapToBookingDTO(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public List<BookingDTO> getOwnerBookings(String ownerEmail) {
        User owner = userRepository.findByEmail(ownerEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Owner not found"));

        return bookingRepository.findAllByOwnerId(owner.getId()).stream()
                .map(this::mapToBookingDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public BookingDTO approveBooking(Long bookingId, String ownerEmail) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found"));

        if (!booking.getTurf().getOwner().getEmail().equals(ownerEmail)) {
            throw new BadRequestException("You are not authorized to manage bookings for this turf.");
        }

        if (booking.getBookingStatus() != Booking.BookingStatus.PENDING) {
            throw new BadRequestException("Booking can only be approved if it is in PENDING status.");
        }

        booking.setBookingStatus(Booking.BookingStatus.CONFIRMED);
        Booking saved = bookingRepository.save(booking);

        return mapToBookingDTO(saved);
    }

    @Override
    @Transactional
    public BookingDTO rejectBooking(Long bookingId, String ownerEmail) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found"));

        if (!booking.getTurf().getOwner().getEmail().equals(ownerEmail)) {
            throw new BadRequestException("You are not authorized to manage bookings for this turf.");
        }

        if (booking.getBookingStatus() != Booking.BookingStatus.PENDING) {
            throw new BadRequestException("Booking can only be rejected if it is in PENDING status.");
        }

        booking.setBookingStatus(Booking.BookingStatus.CANCELLED);
        Booking saved = bookingRepository.save(booking);

        // Release slot
        Slot slot = booking.getSlot();
        slot.setAvailable(true);
        slotRepository.save(slot);

        // Update payment status
        Optional<Payment> paymentOpt = paymentRepository.findByBookingId(bookingId);
        if (paymentOpt.isPresent()) {
            Payment payment = paymentOpt.get();
            payment.setPaymentStatus(Payment.PaymentStatus.FAILED);
            paymentRepository.save(payment);
        }

        return mapToBookingDTO(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public List<BookingDTO> getAllBookingsForAdmin() {
        return bookingRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(this::mapToBookingDTO)
                .collect(Collectors.toList());
    }

    private BookingDTO mapToBookingDTO(Booking booking) {
        Payment payment = paymentRepository.findByBookingId(booking.getId()).orElse(null);
        
        // Dynamically mark completed status if slot date has passed and booking is confirmed
        if (booking.getBookingStatus() == Booking.BookingStatus.CONFIRMED && 
            booking.getSlot().getDate().isBefore(LocalDate.now())) {
            booking.setBookingStatus(Booking.BookingStatus.COMPLETED);
            bookingRepository.save(booking);
        }
        
        return EntityMapper.toBookingDTO(booking, payment);
    }
}
