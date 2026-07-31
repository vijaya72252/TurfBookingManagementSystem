package com.turf.management.dto;

import com.turf.management.entity.Turf;
import lombok.*;

import java.time.LocalDateTime;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TurfDTO {
    private Long id;
    private Long ownerId;
    private String ownerName;
    private String name;
    private String description;
    private String address;
    private String city;
    private String state;
    private Double pricePerHour;
    private Double groundSize;
    private String pitchType;
    private List<String> facilities; // parsed from comma-separated DB values
    private List<String> images;     // parsed from comma-separated DB values
    private Turf.TurfStatus status;
    private Double averageRating;
    private LocalDateTime createdAt;
}
