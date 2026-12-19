package com.foodie.cart.repository;

import com.foodie.cart.entity.CartItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CartItemRepository extends JpaRepository<CartItem, Long> {

    List<CartItem> findByUserEmailOrderByCreatedAtDesc(String userEmail);

    Optional<CartItem> findByUserEmailAndRestaurantIdAndFoodItemId(
        String userEmail, String restaurantId, String foodItemId);

    Optional<CartItem> findByIdAndUserEmail(Long id, String userEmail);

    void deleteByUserEmail(String userEmail);
}
