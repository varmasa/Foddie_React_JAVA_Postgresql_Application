package com.foodie.order.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name="order_items", schema="orders")
public class OrderItem {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    @ManyToOne(fetch=FetchType.LAZY, optional=false) @JoinColumn(name="order_id", nullable=false) private Order order;
    @Column(name="food_item_id", nullable=false, length=150) private String foodItemId;
    @Column(name="food_name", nullable=false, length=255) private String foodName;
    @Column(name="image", columnDefinition="TEXT") private String image;
    @Column(name="price", nullable=false, precision=12, scale=2) private BigDecimal price;
    @Column(name="quantity", nullable=false) private Integer quantity;
    @Column(name="item_total", nullable=false, precision=12, scale=2) private BigDecimal itemTotal;
    public Long getId(){return id;} public Order getOrder(){return order;} public void setOrder(Order v){order=v;}
    public String getFoodItemId(){return foodItemId;} public void setFoodItemId(String v){foodItemId=v;}
    public String getFoodName(){return foodName;} public void setFoodName(String v){foodName=v;}
    public String getImage(){return image;} public void setImage(String v){image=v;}
    public BigDecimal getPrice(){return price;} public void setPrice(BigDecimal v){price=v;}
    public Integer getQuantity(){return quantity;} public void setQuantity(Integer v){quantity=v;}
    public BigDecimal getItemTotal(){return itemTotal;} public void setItemTotal(BigDecimal v){itemTotal=v;}
}
