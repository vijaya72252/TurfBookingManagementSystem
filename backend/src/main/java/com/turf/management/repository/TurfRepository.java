package com.turf.management.repository;

import com.turf.management.entity.Turf;
import com.turf.management.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TurfRepository extends JpaRepository<Turf, Long> {
    List<Turf> findAllByOwner(User owner);
    List<Turf> findAllByOwnerId(Long ownerId);
    List<Turf> findAllByStatus(Turf.TurfStatus status);

    @Query("SELECT t FROM Turf t WHERE t.status = 'ACTIVE' " +
            "AND (:location IS NULL OR LOWER(t.city) LIKE LOWER(CONCAT('%', :location, '%')) OR LOWER(t.address) LIKE LOWER(CONCAT('%', :location, '%')) OR LOWER(t.state) LIKE LOWER(CONCAT('%', :location, '%'))) " +
            "AND (:maxPrice IS NULL OR t.pricePerHour <= :maxPrice) " +
            "AND (:pitchType IS NULL OR t.pitchType = :pitchType)")
    List<Turf> searchTurfs(@Param("location") String location, 
                           @Param("maxPrice") Double maxPrice, 
                           @Param("pitchType") String pitchType);
}
