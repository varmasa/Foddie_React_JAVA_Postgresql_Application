package com.foodie.order.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "orders", schema = "orders")
public class Order {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(name="order_number", nullable=false, unique=true, length=40)
    private String orderNumber;
    @Column(name="user_email", nullable=false, length=255)
    private String userEmail;
    @Column(name="restaurant_id", nullable=false, length=120)
    private String restaurantId;
    @Column(name="restaurant_name", nullable=false, length=255)
    private String restaurantName;
    @Column(name="item_total", nullable=false, precision=12, scale=2)
    private BigDecimal itemTotal;
    @Column(name="delivery_fee", nullable=false, precision=12, scale=2)
    private BigDecimal deliveryFee;
    @Column(name="tax_amount", nullable=false, precision=12, scale=2)
    private BigDecimal taxAmount;
    @Column(name="total_amount", nullable=false, precision=12, scale=2)
    private BigDecimal totalAmount;
    @Column(name="payment_method", nullable=false, length=40)
    private String paymentMethod = "CASH_ON_DELIVERY";
    @Column(name="payment_status", nullable=false, length=30)
    private String paymentStatus = "PENDING";
    @Column(name="order_status", nullable=false, length=30)
    private String orderStatus = "PLACED";
    @Column(name="created_at", nullable=false)
    private Instant createdAt;
    @OneToMany(mappedBy="order", cascade=CascadeType.ALL, orphanRemoval=true, fetch=FetchType.LAZY)
    private List<OrderItem> items = new ArrayList<>();

    @PrePersist void onCreate() { if (createdAt == null) createdAt = Instant.now(); }
    public void addItem(OrderItem item) { items.add(item); item.setOrder(this); }
    public Long getId(){return id;} public String getOrderNumber(){return orderNumber;} public void setOrderNumber(String v){orderNumber=v;}
    public String getUserEmail(){return userEmail;} public void setUserEmail(String v){userEmail=v;}
    public String getRestaurantId(){return restaurantId;} public void setRestaurantId(String v){restaurantId=v;}
    public String getRestaurantName(){return restaurantName;} public void setRestaurantName(String v){restaurantName=v;}
    public BigDecimal getItemTotal(){return itemTotal;} public void setItemTotal(BigDecimal v){itemTotal=v;}
    public BigDecimal getDeliveryFee(){return deliveryFee;} public void setDeliveryFee(BigDecimal v){deliveryFee=v;}
    public BigDecimal getTaxAmount(){return taxAmount;} public void setTaxAmount(BigDecimal v){taxAmount=v;}
    public BigDecimal getTotalAmount(){return totalAmount;} public void setTotalAmount(BigDecimal v){totalAmount=v;}
    public String getPaymentMethod(){return paymentMethod;} public void setPaymentMethod(String v){paymentMethod=v;}
    public String getPaymentStatus(){return paymentStatus;} public void setPaymentStatus(String v){paymentStatus=v;}
    public String getOrderStatus(){return orderStatus;} public void setOrderStatus(String v){orderStatus=v;}
    public Instant getCreatedAt(){return createdAt;} public List<OrderItem> getItems(){return items;}
}
