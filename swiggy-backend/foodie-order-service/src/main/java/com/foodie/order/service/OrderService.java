package com.foodie.order.service;

import com.foodie.order.dto.OrderItemResponse;
import com.foodie.order.dto.OrderResponse;
import com.foodie.order.entity.Order;
import com.foodie.order.entity.OrderItem;
import com.foodie.order.repository.OrderRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.UUID;

@Service
public class OrderService {
    private final OrderRepository orderRepository;
    private final JdbcTemplate jdbcTemplate;
    private final BigDecimal deliveryFee;
    private final BigDecimal taxRate;

    public OrderService(OrderRepository orderRepository, JdbcTemplate jdbcTemplate,
                        @Value("${app.billing.delivery-fee}") BigDecimal deliveryFee,
                        @Value("${app.billing.tax-rate}") BigDecimal taxRate) {
        this.orderRepository=orderRepository; this.jdbcTemplate=jdbcTemplate;
        this.deliveryFee=deliveryFee; this.taxRate=taxRate;
    }

    @Transactional
    public OrderResponse placeOrder(String email) {
        List<CartRow> cart = jdbcTemplate.query("""
            SELECT restaurant_id, restaurant_name, food_item_id, food_name, image, price, quantity
            FROM cart.cart_items WHERE user_email = ? ORDER BY id
            """, (rs, rowNum) -> new CartRow(rs.getString("restaurant_id"), rs.getString("restaurant_name"),
                rs.getString("food_item_id"), rs.getString("food_name"), rs.getString("image"),
                rs.getBigDecimal("price"), rs.getInt("quantity")), email);

        if (cart.isEmpty()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Your cart is empty");
        String restaurantId = cart.get(0).restaurantId();
        String restaurantName = cart.get(0).restaurantName();
        boolean mixedRestaurants = cart.stream().anyMatch(row -> !restaurantId.equals(row.restaurantId()));
        if (mixedRestaurants) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                "Please place separate orders for items from different restaurants");

        BigDecimal itemTotal = cart.stream().map(row -> row.price().multiply(BigDecimal.valueOf(row.quantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add).setScale(2, RoundingMode.HALF_UP);
        BigDecimal tax = itemTotal.multiply(taxRate).setScale(2, RoundingMode.HALF_UP);
        BigDecimal total = itemTotal.add(deliveryFee).add(tax).setScale(2, RoundingMode.HALF_UP);

        Order order = new Order();
        order.setOrderNumber("FD-" + UUID.randomUUID().toString().replace("-", "").substring(0, 12).toUpperCase());
        order.setUserEmail(email); order.setRestaurantId(restaurantId); order.setRestaurantName(restaurantName);
        order.setItemTotal(itemTotal); order.setDeliveryFee(deliveryFee); order.setTaxAmount(tax); order.setTotalAmount(total);
        order.setPaymentMethod("CASH_ON_DELIVERY"); order.setPaymentStatus("PENDING"); order.setOrderStatus("PLACED");
        for (CartRow row : cart) {
            OrderItem item = new OrderItem(); item.setFoodItemId(row.foodItemId()); item.setFoodName(row.foodName());
            item.setImage(row.image()); item.setPrice(row.price()); item.setQuantity(row.quantity());
            item.setItemTotal(row.price().multiply(BigDecimal.valueOf(row.quantity())).setScale(2, RoundingMode.HALF_UP));
            order.addItem(item);
        }
        Order saved = orderRepository.saveAndFlush(order);
        jdbcTemplate.update("DELETE FROM cart.cart_items WHERE user_email = ?", email);
        return toResponse(saved);
    }

    @Transactional(readOnly=true)
    public List<OrderResponse> getOrderHistory(String email) {
        return orderRepository.findAllByUserEmailOrderByCreatedAtDesc(email).stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly=true)
    public OrderResponse getOrder(Long id, String email) {
        Order order = orderRepository.findByIdAndUserEmail(id, email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found"));
        return toResponse(order);
    }

    private OrderResponse toResponse(Order order) {
        List<OrderItemResponse> items = order.getItems().stream().map(i -> new OrderItemResponse(
                i.getId(), i.getFoodItemId(), i.getFoodName(), i.getImage(), i.getPrice(), i.getQuantity(), i.getItemTotal())).toList();
        return new OrderResponse(order.getId(), order.getOrderNumber(), order.getRestaurantId(), order.getRestaurantName(),
                items, order.getItemTotal(), order.getDeliveryFee(), order.getTaxAmount(), order.getTotalAmount(),
                order.getPaymentMethod(), order.getPaymentStatus(), order.getOrderStatus(), order.getCreatedAt());
    }

    private record CartRow(String restaurantId, String restaurantName, String foodItemId, String foodName,
                           String image, BigDecimal price, int quantity) {}
}
