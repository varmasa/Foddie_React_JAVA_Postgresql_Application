package com.foodie.auth.service;

import com.foodie.auth.dto.AuthResponse;
import com.foodie.auth.dto.LoginRequest;
import com.foodie.auth.dto.RegisterRequest;
import com.foodie.auth.dto.UserResponse;
import com.foodie.auth.entity.AppUser;
import com.foodie.auth.entity.RevokedToken;
import com.foodie.auth.exception.EmailAlreadyExistsException;
import com.foodie.auth.repository.RevokedTokenRepository;
import com.foodie.auth.repository.UserRepository;
import io.jsonwebtoken.Claims;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final RevokedTokenRepository revokedTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final long expirationMillis;

    public AuthService(
            UserRepository userRepository,
            RevokedTokenRepository revokedTokenRepository,
            PasswordEncoder passwordEncoder,
            AuthenticationManager authenticationManager,
            JwtService jwtService,
            @Value("${app.jwt.expiration-ms:900000}") long expirationMillis) {
        this.userRepository = userRepository;
        this.revokedTokenRepository = revokedTokenRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
        this.expirationMillis = expirationMillis;
    }

    @Transactional
    public void register(RegisterRequest request) {
        String email = request.email().trim().toLowerCase();

        if (userRepository.existsByEmail(email)) {
            throw new EmailAlreadyExistsException("An account with this email already exists");
        }

        AppUser user = new AppUser();
        user.setName(request.name().trim());
        user.setEmail(email);
        user.setPhone(request.phone().trim());
        user.setPassword(passwordEncoder.encode(request.password()));
        userRepository.save(user);
    }

    public AuthResponse login(LoginRequest request) {
        String email = request.email().trim().toLowerCase();

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(email, request.password()));

        AppUser user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new IllegalStateException("Authenticated user was not found"));

        String token = jwtService.generateToken(user);

        return new AuthResponse(
                "Login successful",
                token,
                "Bearer",
                expirationMillis / 1000,
                new UserResponse(user.getId(), user.getName(), user.getEmail(), user.getPhone())
        );
    }

    @Transactional
    public void logout(String authorizationHeader) {
        if (authorizationHeader == null || !authorizationHeader.startsWith("Bearer ")) {
            throw new IllegalArgumentException("A Bearer access token is required");
        }

        String token = authorizationHeader.substring(7).trim();
        Claims claims = jwtService.parseToken(token);
        String jti = claims.getId();

        if (jti == null || jti.isBlank()) {
            throw new IllegalArgumentException("Token does not contain a token ID");
        }

        if (!revokedTokenRepository.existsByJti(jti)) {
            Instant expiresAt = claims.getExpiration().toInstant();
            revokedTokenRepository.save(new RevokedToken(jti, expiresAt));
        }
    }

    @Transactional(readOnly = true)
    public UserResponse getCurrentUser(String email) {
        AppUser user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        return new UserResponse(user.getId(), user.getName(), user.getEmail(), user.getPhone());
    }
}
