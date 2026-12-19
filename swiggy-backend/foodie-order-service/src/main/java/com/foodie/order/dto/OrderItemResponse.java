package com.foodie.order.dto;

import java.math.BigDecimal;

public record OrderItemResponse(Long id, String foodItemId, String foodName, String image,
                                BigDecimal price, Integer quantity, BigDecimal itemTotal) {}
