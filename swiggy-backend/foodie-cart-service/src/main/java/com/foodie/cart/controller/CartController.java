package com.foodie.cart.controller;

import com.foodie.cart.dto.*;
import com.foodie.cart.service.CartService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/cart")
public class CartController {

    private final CartService cartService;

    public CartController(CartService cartService) {
        this.cartService = cartService;
    }

    @GetMapping
    public ResponseEntity<CartResponse> getCart(Authentication authentication) {
        return ResponseEntity.ok(cartService.getCart(authentication.getName()));
    }

    @PostMapping("/items")
    public ResponseEntity<CartResponse> addItem(
        Authentication authentication,
        @Valid @RequestBody AddCartItemRequest request) {

        return ResponseEntity.status(HttpStatus.CREATED)
            .body(cartService.addItem(authentication.getName(), request));
    }

    @PutMapping("/items/{id}")
    public ResponseEntity<CartResponse> updateQuantity(
        Authentication authentication,
        @PathVariable Long id,
        @Valid @RequestBody UpdateCartItemRequest request) {

        return ResponseEntity.ok(
            cartService.updateQuantity(authentication.getName(), id, request));
    }

    @DeleteMapping("/items/{id}")
    public ResponseEntity<CartResponse> removeItem(
        Authentication authentication,
        @PathVariable Long id) {

        return ResponseEntity.ok(
            cartService.removeItem(authentication.getName(), id));
    }

    @DeleteMapping
    public ResponseEntity<Void> clearCart(Authentication authentication) {
        cartService.clearCart(authentication.getName());
        return ResponseEntity.noContent().build();
    }
}
