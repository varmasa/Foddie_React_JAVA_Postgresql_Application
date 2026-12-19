package com.foodie.cart.dto;

import com.foodie.cart.entity.CartItem;
import java.math.BigDecimal;

public record CartItemResponse(
    Long id,
    String restaurantId,
    String restaurantName,
    String foodItemId,
    String foodName,
    String image,
    BigDecimal price,
    Integer quantity,
    BigDecimal itemTotal
) {
    public static CartItemResponse from(CartItem item) {
        BigDecimal total = item.getPrice()
            .multiply(BigDecimal.valueOf(item.getQuantity()));

        return new CartItemResponse(
            item.getId(),
            item.getRestaurantId(),
            item.getRestaurantName(),
            item.getFoodItemId(),
            item.getFoodName(),
            item.getImage(),
            item.getPrice(),
            item.getQuantity(),
            total
        );
    }
}
