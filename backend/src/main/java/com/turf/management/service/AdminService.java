package com.turf.management.service;

import com.turf.management.dto.UserDTO;
import com.turf.management.entity.User;

import java.util.List;

public interface AdminService {
    List<UserDTO> getUsersByRole(User.Role role);
    UserDTO updateUserStatus(Long userId, User.UserStatus status);
    UserDTO approveOwner(Long ownerId);
}
