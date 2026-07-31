package com.turf.management.service.impl;

import com.turf.management.dto.TurfDTO;
import com.turf.management.entity.Turf;
import com.turf.management.entity.User;
import com.turf.management.exception.BadRequestException;
import com.turf.management.exception.ResourceNotFoundException;
import com.turf.management.mapper.EntityMapper;
import com.turf.management.repository.ReviewRepository;
import com.turf.management.repository.TurfRepository;
import com.turf.management.repository.UserRepository;
import com.turf.management.service.TurfService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TurfServiceImpl implements TurfService {

    private final TurfRepository turfRepository;
    private final UserRepository userRepository;
    private final ReviewRepository reviewRepository;

    @Override
    @Transactional(readOnly = true)
    public List<TurfDTO> getAllActiveTurfs() {
        return turfRepository.findAllByStatus(Turf.TurfStatus.ACTIVE).stream()
                .map(this::mapToTurfDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public TurfDTO getTurfById(Long id) {
        Turf turf = turfRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Turf not found with id: " + id));
        return mapToTurfDTO(turf);
    }

    @Override
    @Transactional(readOnly = true)
    public List<TurfDTO> searchTurfs(String location, Double maxPrice, String pitchType, String facility) {
        List<Turf> turfs = turfRepository.searchTurfs(
                location != null && !location.trim().isEmpty() ? location.trim() : null,
                maxPrice,
                pitchType != null && !pitchType.trim().isEmpty() ? pitchType.trim() : null
        );

        return turfs.stream()
                .filter(t -> {
                    if (facility == null || facility.trim().isEmpty()) {
                        return true;
                    }
                    if (t.getFacilities() == null) return false;
                    return t.getFacilities().toLowerCase().contains(facility.trim().toLowerCase());
                })
                .map(this::mapToTurfDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<TurfDTO> getOwnerTurfs(String ownerEmail) {
        User owner = userRepository.findByEmail(ownerEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Owner not found"));
        return turfRepository.findAllByOwner(owner).stream()
                .map(this::mapToTurfDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public TurfDTO createTurf(TurfDTO turfDTO, String ownerEmail) {
        User owner = userRepository.findByEmail(ownerEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Owner not found"));

        if (owner.getStatus() != User.UserStatus.ACTIVE) {
            throw new BadRequestException("Only approved Turf Owners can add turfs.");
        }

        String facilities = turfDTO.getFacilities() != null ? String.join(",", turfDTO.getFacilities()) : "";
        String images = turfDTO.getImages() != null ? String.join(",", turfDTO.getImages()) : "";

        Turf turf = Turf.builder()
                .owner(owner)
                .name(turfDTO.getName())
                .description(turfDTO.getDescription())
                .address(turfDTO.getAddress())
                .city(turfDTO.getCity())
                .state(turfDTO.getState())
                .pricePerHour(turfDTO.getPricePerHour())
                .groundSize(turfDTO.getGroundSize())
                .pitchType(turfDTO.getPitchType())
                .facilities(facilities)
                .images(images)
                .status(Turf.TurfStatus.ACTIVE) // Created active by default
                .build();

        Turf savedTurf = turfRepository.save(turf);
        return mapToTurfDTO(savedTurf);
    }

    @Override
    @Transactional
    public TurfDTO updateTurf(Long id, TurfDTO turfDTO, String ownerEmail) {
        Turf turf = turfRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Turf not found"));

        if (!turf.getOwner().getEmail().equals(ownerEmail)) {
            throw new BadRequestException("You can only manage your own turfs.");
        }

        String facilities = turfDTO.getFacilities() != null ? String.join(",", turfDTO.getFacilities()) : "";
        String images = turfDTO.getImages() != null ? String.join(",", turfDTO.getImages()) : "";

        turf.setName(turfDTO.getName());
        turf.setDescription(turfDTO.getDescription());
        turf.setAddress(turfDTO.getAddress());
        turf.setCity(turfDTO.getCity());
        turf.setState(turfDTO.getState());
        turf.setPricePerHour(turfDTO.getPricePerHour());
        turf.setGroundSize(turfDTO.getGroundSize());
        turf.setPitchType(turfDTO.getPitchType());
        turf.setFacilities(facilities);
        turf.setImages(images);

        Turf updatedTurf = turfRepository.save(turf);
        return mapToTurfDTO(updatedTurf);
    }

    @Override
    @Transactional
    public void deleteTurf(Long id, String ownerEmail) {
        Turf turf = turfRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Turf not found"));

        if (!turf.getOwner().getEmail().equals(ownerEmail)) {
            throw new BadRequestException("You can only manage your own turfs.");
        }

        turfRepository.delete(turf);
    }

    @Override
    @Transactional(readOnly = true)
    public List<TurfDTO> getAllTurfsForAdmin() {
        return turfRepository.findAll().stream()
                .map(this::mapToTurfDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public void deleteTurfByAdmin(Long id) {
        Turf turf = turfRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Turf not found"));
        turfRepository.delete(turf);
    }

    private TurfDTO mapToTurfDTO(Turf turf) {
        Double avgRating = reviewRepository.getAverageRatingForTurf(turf.getId());
        return EntityMapper.toTurfDTO(turf, avgRating);
    }
}
