package com.turf.management.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "turfs")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Turf {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "owner_id", nullable = false)
    private User owner;

    @Column(nullable = false)
    private String name;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(nullable = false)
    private String address;

    @Column(nullable = false)
    private String city;

    @Column(nullable = false)
    private String state;

    @Column(name = "price_per_hour", nullable = false)
    private Double pricePerHour;

    @Column(name = "ground_size", nullable = false)
    private Double groundSize; // e.g. in square yards or meters

    @Column(name = "pitch_type", nullable = false)
    private String pitchType; // e.g. Clay, Mat, Artificial Grass

    @Column(length = 1000)
    private String facilities; // Comma separated list, e.g., "Flood Lights, Parking, Washroom"

    @Column(length = 2000)
    private String images; // Comma separated URLs

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TurfStatus status;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    public enum TurfStatus {
        PENDING,
        ACTIVE,
        DEACTIVE
    }
}
