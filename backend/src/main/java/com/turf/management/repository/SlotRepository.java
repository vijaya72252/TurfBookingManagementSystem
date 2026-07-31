package com.turf.management.repository;

import com.turf.management.entity.Slot;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface SlotRepository extends JpaRepository<Slot, Long> {
    List<Slot> findAllByTurfId(Long turfId);
    List<Slot> findAllByTurfIdAndDate(Long turfId, LocalDate date);
    List<Slot> findAllByTurfIdAndDateAndAvailableTrue(Long turfId, LocalDate date);

    void deleteAllByTurfIdAndDate(Long turfId, LocalDate date);

    @Query("SELECT s FROM Slot s WHERE s.turf.id = :turfId AND s.date = :date " +
           "AND ((s.startTime < :endTime AND s.endTime > :startTime))")
    List<Slot> findOverlappingSlots(@Param("turfId") Long turfId, 
                                    @Param("date") LocalDate date, 
                                    @Param("startTime") LocalTime startTime, 
                                    @Param("endTime") LocalTime endTime);
}
