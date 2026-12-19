package com.railseat.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "coach_classes")
public class CoachClass {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 10)
    private String code;

    @Column(nullable = false, length = 60)
    private String name;

    @Column(name = "base_fare_per_km", nullable = false, precision = 8, scale = 2)
    private BigDecimal baseFarePerKm;

    @Column(name = "min_fare", nullable = false, precision = 10, scale = 2)
    private BigDecimal minFare;

    @Column(name = "berths_per_bay", nullable = false)
    private Integer berthsPerBay;

    @Column(length = 255)
    private String description;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public BigDecimal getBaseFarePerKm() { return baseFarePerKm; }
    public void setBaseFarePerKm(BigDecimal baseFarePerKm) { this.baseFarePerKm = baseFarePerKm; }

    public BigDecimal getMinFare() { return minFare; }
    public void setMinFare(BigDecimal minFare) { this.minFare = minFare; }

    public Integer getBerthsPerBay() { return berthsPerBay; }
    public void setBerthsPerBay(Integer berthsPerBay) { this.berthsPerBay = berthsPerBay; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
}
