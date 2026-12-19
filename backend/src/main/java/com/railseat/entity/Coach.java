package com.railseat.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "coaches")
public class Coach {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "train_id", nullable = false)
    private Train train;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "coach_class_id", nullable = false)
    private CoachClass coachClass;

    @Column(name = "coach_code", nullable = false, length = 10)
    private String coachCode;

    @Column(name = "coach_order", nullable = false)
    private Integer coachOrder;

    @Column(name = "total_berths", nullable = false)
    private Integer totalBerths;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Train getTrain() { return train; }
    public void setTrain(Train train) { this.train = train; }

    public CoachClass getCoachClass() { return coachClass; }
    public void setCoachClass(CoachClass coachClass) { this.coachClass = coachClass; }

    public String getCoachCode() { return coachCode; }
    public void setCoachCode(String coachCode) { this.coachCode = coachCode; }

    public Integer getCoachOrder() { return coachOrder; }
    public void setCoachOrder(Integer coachOrder) { this.coachOrder = coachOrder; }

    public Integer getTotalBerths() { return totalBerths; }
    public void setTotalBerths(Integer totalBerths) { this.totalBerths = totalBerths; }
}
