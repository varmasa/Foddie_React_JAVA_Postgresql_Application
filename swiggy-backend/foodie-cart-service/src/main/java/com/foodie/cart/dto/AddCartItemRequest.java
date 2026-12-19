package com.foodie.cart.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public record AddCartItemRequest(
    @NotBlank @Size(max = 100) String restaurantId,
    @NotBlank @Size(max = 200) String restaurantName,
    @NotBlank @Size(max = 100) String foodItemId,
    @NotBlank @Size(max = 200) String foodName,
    @Size(max = 2000) String image,
    @NotNull @DecimalMin("0.01") @Digits(integer = 8, fraction = 2)
    BigDecimal price,
    @NotNull @Min(1) @Max(99) Integer quantity
) {}
