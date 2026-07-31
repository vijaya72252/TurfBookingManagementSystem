package com.turf.management.service.impl;

import com.turf.management.dto.BulkSlotCreateRequest;
import com.turf.management.dto.SlotDTO;
import com.turf.management.entity.Slot;
import com.turf.management.entity.Turf;
import com.turf.management.exception.BadRequestException;
import com.turf.management.exception.ResourceNotFoundException;
import com.turf.management.mapper.EntityMapper;
import com.turf.management.entity.Booking;
import com.turf.management.repository.BookingRepository;
import com.turf.management.repository.SlotRepository;
import com.turf.management.repository.TurfRepository;
import com.turf.management.service.SlotService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.EnumSet;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SlotServiceImpl implements SlotService {

    private final SlotRepository slotRepository;
    private final TurfRepository turfRepository;
    private final BookingRepository bookingRepository;

    @Override
    @Transactional(readOnly = true)
    public List<SlotDTO> getSlotsByTurfAndDate(Long turfId, LocalDate date, String ownerEmail) {
        Turf turf = turfRepository.findById(turfId)
                .orElseThrow(() -> new ResourceNotFoundException("Turf not found"));

        if (!turf.getOwner().getEmail().equals(ownerEmail)) {
            throw new BadRequestException("You can only manage slots for your own turfs.");
        }

        return slotRepository.findAllByTurfIdAndDate(turfId, date).stream()
                .map(EntityMapper::toSlotDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<SlotDTO> getAvailableSlotsByTurfAndDate(Long turfId, LocalDate date) {
        return slotRepository.findAllByTurfIdAndDateAndAvailableTrue(turfId, date).stream()
                .map(EntityMapper::toSlotDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public List<SlotDTO> createBulkSlots(BulkSlotCreateRequest request, String ownerEmail) {
        Turf turf = turfRepository.findById(request.getTurfId())
                .orElseThrow(() -> new ResourceNotFoundException("Turf not found"));

        if (!turf.getOwner().getEmail().equals(ownerEmail)) {
            throw new BadRequestException("You can only manage slots for your own turfs.");
        }

        if (request.getStartDate().isAfter(request.getEndDate())) {
            throw new BadRequestException("Start date must be on or before end date.");
        }

        if (request.getStartTime().isAfter(request.getEndTime()) || request.getStartTime().equals(request.getEndTime())) {
            throw new BadRequestException("Start time must be before end time.");
        }

        List<Slot> allCreatedSlots = new ArrayList<>();

        // Iterate over each date in the range
        LocalDate currentDate = request.getStartDate();
        while (!currentDate.isAfter(request.getEndDate())) {
            List<Slot> daySlots = generateSlotsForDay(turf, currentDate, request.getStartTime(), request.getEndTime(), request.getSlotDurationMinutes());
            allCreatedSlots.addAll(daySlots);
            currentDate = currentDate.plusDays(1);
        }

        if (allCreatedSlots.isEmpty()) {
            throw new BadRequestException(
                    "No new slots were created. They may already exist for the selected dates and times.");
        }

        slotRepository.saveAll(allCreatedSlots);

        return allCreatedSlots.stream()
                .map(EntityMapper::toSlotDTO)
                .collect(Collectors.toList());
    }

    private List<Slot> generateSlotsForDay(Turf turf, LocalDate date, LocalTime startTime, LocalTime endTime, int durationMinutes) {
        List<Slot> daySlots = new ArrayList<>();
        LocalTime currentStart = startTime;

        while (currentStart.plusMinutes(durationMinutes).isBefore(endTime) ||
               currentStart.plusMinutes(durationMinutes).equals(endTime)) {
            LocalTime currentEnd = currentStart.plusMinutes(durationMinutes);

            // Check for overlapping slots to avoid duplicates
            List<Slot> overlap = slotRepository.findOverlappingSlots(turf.getId(), date, currentStart, currentEnd);

            if (overlap.isEmpty()) {
                Slot slot = Slot.builder()
                        .turf(turf)
                        .date(date)
                        .startTime(currentStart)
                        .endTime(currentEnd)
                        .available(true)
                        .build();
                daySlots.add(slot);
            }

            currentStart = currentEnd;
        }

        return daySlots;
    }

    @Override
    @Transactional
    public SlotDTO updateSlot(Long id, SlotDTO slotDTO, String ownerEmail) {
        Slot slot = slotRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Slot not found"));

        if (!slot.getTurf().getOwner().getEmail().equals(ownerEmail)) {
            throw new BadRequestException("You can only manage slots for your own turfs.");
        }

        if (Boolean.TRUE.equals(slotDTO.getAvailable())
                && bookingRepository.existsBySlotIdAndBookingStatusIn(
                        id, EnumSet.of(Booking.BookingStatus.PENDING, Booking.BookingStatus.CONFIRMED))) {
            throw new BadRequestException("Cannot mark this slot available while it has an active booking.");
        }

        if (slotDTO.getStartTime() != null) {
            slot.setStartTime(slotDTO.getStartTime());
        }
        if (slotDTO.getEndTime() != null) {
            slot.setEndTime(slotDTO.getEndTime());
        }
        if (slotDTO.getAvailable() != null) {
            slot.setAvailable(slotDTO.getAvailable());
        }

        Slot updated = slotRepository.save(slot);
        return EntityMapper.toSlotDTO(updated);
    }

    @Override
    @Transactional
    public void deleteSlot(Long id, String ownerEmail) {
        Slot slot = slotRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Slot not found"));

        if (!slot.getTurf().getOwner().getEmail().equals(ownerEmail)) {
            throw new BadRequestException("You can only manage slots for your own turfs.");
        }

        slotRepository.delete(slot);
    }

    @Override
    @Transactional
    public void blockDate(Long turfId, LocalDate date, String ownerEmail) {
        Turf turf = turfRepository.findById(turfId)
                .orElseThrow(() -> new ResourceNotFoundException("Turf not found"));

        if (!turf.getOwner().getEmail().equals(ownerEmail)) {
            throw new BadRequestException("You can only manage slots for your own turfs.");
        }

        // Block all available (unbooked) slots on this date
        List<Slot> slots = slotRepository.findAllByTurfIdAndDate(turfId, date);
        for (Slot slot : slots) {
            slot.setAvailable(false);
        }
        slotRepository.saveAll(slots);
    }

    @Override
    @Transactional
    public void markHoliday(Long turfId, LocalDate date, String ownerEmail) {
        Turf turf = turfRepository.findById(turfId)
                .orElseThrow(() -> new ResourceNotFoundException("Turf not found"));

        if (!turf.getOwner().getEmail().equals(ownerEmail)) {
            throw new BadRequestException("You can only manage slots for your own turfs.");
        }

        // Holiday: delete all slots on that date (only available/unbooked ones)
        List<Slot> slots = slotRepository.findAllByTurfIdAndDate(turfId, date);
        List<Slot> deletableSlots = slots.stream()
                .filter(Slot::getAvailable)
                .collect(Collectors.toList());

        slotRepository.deleteAll(deletableSlots);
    }
}
