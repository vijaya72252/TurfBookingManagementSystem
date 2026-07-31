package com.turf.management.config;

import com.turf.management.entity.User;
import com.turf.management.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class DatabaseSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        // 1. Seed/Reset Admin
        User admin = userRepository.findByEmail("admin@cricturf.com").orElse(new User());
        admin.setName("System Admin");
        admin.setEmail("admin@cricturf.com");
        admin.setPassword(passwordEncoder.encode("Admin@123"));
        admin.setPhone("9876543210");
        admin.setRole(User.Role.ADMIN);
        admin.setStatus(User.UserStatus.ACTIVE);
        userRepository.save(admin);
        log.info("Initialized system admin account: admin@cricturf.com / Admin@123");

        // 2. Seed/Reset Customer/Player
        User customer = userRepository.findByEmail("player@cricturf.com").orElse(new User());
        customer.setName("Robin Sharma");
        customer.setEmail("player@cricturf.com");
        customer.setPassword(passwordEncoder.encode("Player@123"));
        customer.setPhone("9876543211");
        customer.setRole(User.Role.CUSTOMER);
        customer.setStatus(User.UserStatus.ACTIVE);
        userRepository.save(customer);
        log.info("Initialized player account: player@cricturf.com / Player@123");

        // 3. Seed/Reset Owner
        User owner = userRepository.findByEmail("owner@cricturf.com").orElse(new User());
        owner.setName("Karan Malhotra");
        owner.setEmail("owner@cricturf.com");
        owner.setPassword(passwordEncoder.encode("Owner@123"));
        owner.setPhone("9876543212");
        owner.setRole(User.Role.TURF_OWNER);
        owner.setStatus(User.UserStatus.ACTIVE);
        userRepository.save(owner);
        log.info("Initialized turf owner account: owner@cricturf.com / Owner@123");
    }
}
