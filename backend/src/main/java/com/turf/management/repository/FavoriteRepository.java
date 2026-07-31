package com.turf.management.repository;

import com.turf.management.entity.Favorite;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface FavoriteRepository extends JpaRepository<Favorite, Long> {
    List<Favorite> findAllByCustomerId(Long customerId);
    boolean existsByCustomerIdAndTurfId(Long customerId, Long turfId);
    Optional<Favorite> findByCustomerIdAndTurfId(Long customerId, Long turfId);
}
