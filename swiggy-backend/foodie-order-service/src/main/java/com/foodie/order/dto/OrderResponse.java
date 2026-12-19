package com.foodie.order.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public record OrderResponse(Long id, String orderNumber, String restaurantId, String restaurantName,
                            List<OrderItemResponse> items, BigDecimal itemTotal, BigDecimal deliveryFee,
                            BigDecimal taxAmount, BigDecimal totalAmount, String paymentMethod,
                            String paymentStatus, String orderStatus, Instant createdAt) {}
