package com.turf.management.repository;

import com.turf.management.entity.Booking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

@Repository
public interface BookingRepository extends JpaRepository<Booking, Long> {
    List<Booking> findAllByCustomerIdOrderByCreatedAtDesc(Long customerId);

    boolean existsBySlotIdAndBookingStatusIn(Long slotId, Collection<Booking.BookingStatus> statuses);
    
    @Query("SELECT b FROM Booking b WHERE b.turf.owner.id = :ownerId ORDER BY b.createdAt DESC")
    List<Booking> findAllByOwnerId(@Param("ownerId") Long ownerId);

    List<Booking> findAllByOrderByCreatedAtDesc();

    boolean existsByCustomerIdAndTurfIdAndBookingStatus(Long customerId, Long turfId, Booking.BookingStatus status);

    @Query("SELECT COUNT(b) FROM Booking b WHERE b.bookingStatus = 'CONFIRMED' OR b.bookingStatus = 'COMPLETED'")
    long countSuccessfulBookings();

    @Query("SELECT SUM(b.amount) FROM Booking b WHERE b.bookingStatus = 'CONFIRMED' OR b.bookingStatus = 'COMPLETED'")
    Double calculateTotalRevenue();

    @Query("SELECT SUM(b.amount) FROM Booking b WHERE b.turf.owner.id = :ownerId AND (b.bookingStatus = 'CONFIRMED' OR b.bookingStatus = 'COMPLETED')")
    Double calculateRevenueByOwnerId(@Param("ownerId") Long ownerId);

    @Query("SELECT COUNT(b) FROM Booking b WHERE b.turf.owner.id = :ownerId AND (b.bookingStatus = 'CONFIRMED' OR b.bookingStatus = 'COMPLETED')")
    long countBookingsByOwnerId(@Param("ownerId") Long ownerId);

    @Query("SELECT b.turf.name, COUNT(b) FROM Booking b GROUP BY b.turf.id ORDER BY COUNT(b) DESC")
    List<Object[]> findMostBookedTurfs();

    @Query("SELECT b.turf.name, COUNT(b) FROM Booking b WHERE b.turf.owner.id = :ownerId GROUP BY b.turf.id ORDER BY COUNT(b) DESC")
    List<Object[]> findMostBookedTurfsByOwnerId(@Param("ownerId") Long ownerId);

    @Query("SELECT MONTHNAME(b.bookingDate), SUM(b.amount) FROM Booking b " +
           "WHERE b.bookingStatus = 'CONFIRMED' OR b.bookingStatus = 'COMPLETED' " +
           "GROUP BY MONTH(b.bookingDate), MONTHNAME(b.bookingDate) ORDER BY MONTH(b.bookingDate)")
    List<Object[]> getMonthlyRevenueStats();

    @Query("SELECT MONTHNAME(b.bookingDate), SUM(b.amount) FROM Booking b " +
           "WHERE b.turf.owner.id = :ownerId AND (b.bookingStatus = 'CONFIRMED' OR b.bookingStatus = 'COMPLETED') " +
           "GROUP BY MONTH(b.bookingDate), MONTHNAME(b.bookingDate) ORDER BY MONTH(b.bookingDate)")
    List<Object[]> getMonthlyRevenueStatsByOwnerId(@Param("ownerId") Long ownerId);
}
