package com.foodie.cart.service;

import com.foodie.cart.dto.*;
import com.foodie.cart.entity.CartItem;
import com.foodie.cart.repository.CartItemRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;

@Service
public class CartService {

    private final CartItemRepository repository;

    public CartService(CartItemRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public CartResponse getCart(String email) {
        List<CartItem> items =
            repository.findByUserEmailOrderByCreatedAtDesc(email);

        List<CartItemResponse> responses = items.stream()
            .map(CartItemResponse::from)
            .toList();

        int totalItems = items.stream()
            .mapToInt(CartItem::getQuantity)
            .sum();

        BigDecimal totalPrice = items.stream()
            .map(item -> item.getPrice()
                .multiply(BigDecimal.valueOf(item.getQuantity())))
            .reduce(BigDecimal.ZERO, BigDecimal::add);

        return new CartResponse(responses, totalItems, totalPrice);
    }

    @Transactional
    public CartResponse addItem(String email, AddCartItemRequest request) {
        CartItem item = repository
            .findByUserEmailAndRestaurantIdAndFoodItemId(
                email, request.restaurantId(), request.foodItemId())
            .orElse(null);

        if (item == null) {
            item = new CartItem();
            item.setUserEmail(email);
            item.setRestaurantId(request.restaurantId());
            item.setRestaurantName(request.restaurantName());
            item.setFoodItemId(request.foodItemId());
            item.setFoodName(request.foodName());
            item.setImage(request.image());
            item.setPrice(request.price());
            item.setQuantity(request.quantity());
        } else {
            int updatedQuantity = item.getQuantity() + request.quantity();
            if (updatedQuantity > 99) {
                throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Maximum quantity per item is 99");
            }
            item.setQuantity(updatedQuantity);
            item.setRestaurantName(request.restaurantName());
            item.setFoodName(request.foodName());
            item.setImage(request.image());
            item.setPrice(request.price());
        }

        repository.save(item);
        return getCart(email);
    }

    @Transactional
    public CartResponse updateQuantity(
        String email, Long itemId, UpdateCartItemRequest request) {

        CartItem item = repository.findByIdAndUserEmail(itemId, email)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Cart item not found"));

        item.setQuantity(request.quantity());
        repository.save(item);
        return getCart(email);
    }

    @Transactional
    public CartResponse removeItem(String email, Long itemId) {
        CartItem item = repository.findByIdAndUserEmail(itemId, email)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Cart item not found"));

        repository.delete(item);
        return getCart(email);
    }

    @Transactional
    public void clearCart(String email) {
        repository.deleteByUserEmail(email);
    }
}
