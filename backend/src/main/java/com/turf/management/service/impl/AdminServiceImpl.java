package com.turf.management.service.impl;

import com.turf.management.dto.UserDTO;
import com.turf.management.entity.User;
import com.turf.management.exception.BadRequestException;
import com.turf.management.exception.ResourceNotFoundException;
import com.turf.management.mapper.EntityMapper;
import com.turf.management.repository.UserRepository;
import com.turf.management.service.AdminService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AdminServiceImpl implements AdminService {

    private final UserRepository userRepository;

    @Override
    @Transactional(readOnly = true)
    public List<UserDTO> getUsersByRole(User.Role role) {
        return userRepository.findAllByRole(role).stream()
                .map(EntityMapper::toUserDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public UserDTO updateUserStatus(Long userId, User.UserStatus status) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));
        
        user.setStatus(status);
        User updated = userRepository.save(user);
        return EntityMapper.toUserDTO(updated);
    }

    @Override
    @Transactional
    public UserDTO approveOwner(Long ownerId) {
        User owner = userRepository.findById(ownerId)
                .orElseThrow(() -> new ResourceNotFoundException("Turf owner not found with id: " + ownerId));

        if (owner.getRole() != User.Role.TURF_OWNER) {
            throw new BadRequestException("Selected user is not a turf owner.");
        }

        owner.setStatus(User.UserStatus.ACTIVE);
        User approved = userRepository.save(owner);
        return EntityMapper.toUserDTO(approved);
    }
}
