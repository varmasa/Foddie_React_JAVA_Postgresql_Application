package com.foodie.cart.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(
    name = "cart_items",
    schema = "cart",
    uniqueConstraints = @UniqueConstraint(
        name = "uk_cart_user_food",
        columnNames = {"user_email", "restaurant_id", "food_item_id"}),
    indexes = @Index(name = "idx_cart_user_email", columnList = "user_email")
)
public class CartItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_email", nullable = false, length = 180)
    private String userEmail;

    @Column(name = "restaurant_id", nullable = false, length = 100)
    private String restaurantId;

    @Column(name = "restaurant_name", nullable = false, length = 200)
    private String restaurantName;

    @Column(name = "food_item_id", nullable = false, length = 100)
    private String foodItemId;

    @Column(name = "food_name", nullable = false, length = 200)
    private String foodName;

    @Column(columnDefinition = "TEXT")
    private String image;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal price;

    @Column(nullable = false)
    private Integer quantity;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        createdAt = now;
        updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public String getUserEmail() { return userEmail; }
    public String getRestaurantId() { return restaurantId; }
    public String getRestaurantName() { return restaurantName; }
    public String getFoodItemId() { return foodItemId; }
    public String getFoodName() { return foodName; }
    public String getImage() { return image; }
    public BigDecimal getPrice() { return price; }
    public Integer getQuantity() { return quantity; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }

    public void setUserEmail(String userEmail) { this.userEmail = userEmail; }
    public void setRestaurantId(String restaurantId) { this.restaurantId = restaurantId; }
    public void setRestaurantName(String restaurantName) { this.restaurantName = restaurantName; }
    public void setFoodItemId(String foodItemId) { this.foodItemId = foodItemId; }
    public void setFoodName(String foodName) { this.foodName = foodName; }
    public void setImage(String image) { this.image = image; }
    public void setPrice(BigDecimal price) { this.price = price; }
    public void setQuantity(Integer quantity) { this.quantity = quantity; }
}
