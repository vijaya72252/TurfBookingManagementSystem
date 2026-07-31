package com.turf.management.service;

import com.turf.management.dto.BulkSlotCreateRequest;
import com.turf.management.dto.SlotDTO;

import java.time.LocalDate;
import java.util.List;

public interface SlotService {
    List<SlotDTO> getSlotsByTurfAndDate(Long turfId, LocalDate date, String ownerEmail);
    List<SlotDTO> getAvailableSlotsByTurfAndDate(Long turfId, LocalDate date);
    List<SlotDTO> createBulkSlots(BulkSlotCreateRequest request, String ownerEmail);
    SlotDTO updateSlot(Long id, SlotDTO slotDTO, String ownerEmail);
    void deleteSlot(Long id, String ownerEmail);
    void blockDate(Long turfId, LocalDate date, String ownerEmail);
    void markHoliday(Long turfId, LocalDate date, String ownerEmail);
}
