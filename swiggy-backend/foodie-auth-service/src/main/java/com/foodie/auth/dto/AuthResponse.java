package com.foodie.auth.dto;

public record AuthResponse(
        String message,
        String accessToken,
        String tokenType,
        long expiresIn,
        UserResponse user
) {
}
