package com.turf.management.service;

import com.turf.management.dto.*;

public interface AuthService {
    AuthResponse registerCustomer(RegisterRequest request);
    AuthResponse registerOwner(RegisterRequest request);
    AuthResponse login(LoginRequest request);
    UserDTO getProfile(String email);
    void changePassword(String email, ChangePasswordRequest request);
}
