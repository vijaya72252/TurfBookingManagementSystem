package com.turf.management.repository;

import com.turf.management.entity.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ReviewRepository extends JpaRepository<Review, Long> {
    List<Review> findAllByTurfId(Long turfId);

    @Query("SELECT COALESCE(AVG(r.rating), 0.0) FROM Review r WHERE r.turf.id = :turfId")
    Double getAverageRatingForTurf(@Param("turfId") Long turfId);
}
