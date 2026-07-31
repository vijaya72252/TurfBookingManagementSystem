package com.turf.management.service.impl;

import com.turf.management.dto.*;
import com.turf.management.entity.User;
import com.turf.management.exception.BadRequestException;
import com.turf.management.exception.ResourceNotFoundException;
import com.turf.management.exception.UnauthorizedException;
import com.turf.management.mapper.EntityMapper;
import com.turf.management.repository.UserRepository;
import com.turf.management.security.JwtTokenProvider;
import com.turf.management.security.UserPrincipal;
import com.turf.management.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider tokenProvider;

    @Override
    @Transactional
    public AuthResponse registerCustomer(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new BadRequestException("Email is already registered!");
        }

        User user = User.builder()
                .name(request.getName())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .phone(request.getPhone())
                .role(User.Role.CUSTOMER)
                .status(User.UserStatus.ACTIVE) // Customers are active by default
                .build();

        User savedUser = userRepository.save(user);

        // Generate token directly from saved user (no re-authentication needed)
        UserPrincipal userPrincipal = new UserPrincipal(savedUser);
        UsernamePasswordAuthenticationToken authentication =
                new UsernamePasswordAuthenticationToken(userPrincipal, null, userPrincipal.getAuthorities());
        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = tokenProvider.generateToken(authentication);

        return AuthResponse.builder()
                .token(jwt)
                .user(EntityMapper.toUserDTO(savedUser))
                .build();
    }

    @Override
    @Transactional
    public AuthResponse registerOwner(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new BadRequestException("Email is already registered!");
        }

        User user = User.builder()
                .name(request.getName())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .phone(request.getPhone())
                .role(User.Role.TURF_OWNER)
                .status(User.UserStatus.PENDING) // Turf owners must be approved by ADMIN
                .build();

        User savedUser = userRepository.save(user);

        return AuthResponse.builder()
                .token(null) // No token since account is PENDING approval
                .user(EntityMapper.toUserDTO(savedUser))
                .build();
    }

    @Override
    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new UnauthorizedException("Invalid email or password"));

        if (user.getStatus() == User.UserStatus.PENDING) {
            throw new BadRequestException("Your account is pending admin approval.");
        }
        if (user.getStatus() == User.UserStatus.DEACTIVE) {
            throw new BadRequestException("Your account has been deactivated. Please contact support.");
        }

        return getAuthResponseForUser(request.getEmail(), request.getPassword());
    }

    @Override
    @Transactional(readOnly = true)
    public UserDTO getProfile(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));
        return EntityMapper.toUserDTO(user);
    }

    @Override
    @Transactional
    public void changePassword(String email, ChangePasswordRequest request) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));

        if (!passwordEncoder.matches(request.getOldPassword(), user.getPassword())) {
            throw new BadRequestException("Current password does not match!");
        }

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
    }

    private AuthResponse getAuthResponseForUser(String email, String password) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(email, password)
        );

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = tokenProvider.generateToken(authentication);

        UserPrincipal userPrincipal = (UserPrincipal) authentication.getPrincipal();

        return AuthResponse.builder()
                .token(jwt)
                .user(EntityMapper.toUserDTO(userPrincipal.getUser()))
                .build();
    }
}
