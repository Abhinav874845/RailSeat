package com.railseat.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "berths")
public class Berth {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "coach_id", nullable = false)
    private Coach coach;

    @Column(name = "berth_number", nullable = false)
    private Integer berthNumber;

    @Column(name = "berth_label", nullable = false, length = 10)
    private String berthLabel;

    @Enumerated(EnumType.STRING)
    @Column(name = "berth_type", nullable = false, length = 15)
    private BerthType berthType;

    @Column(name = "bay_number", nullable = false)
    private Integer bayNumber;

    @Column(name = "position_in_bay", nullable = false)
    private Integer positionInBay;

    @Column(name = "is_window", nullable = false)
    private boolean window;

    @Enumerated(EnumType.STRING)
    @Column(name = "operational_status", nullable = false, length = 20)
    private OperationalStatus operationalStatus = OperationalStatus.ACTIVE;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Coach getCoach() { return coach; }
    public void setCoach(Coach coach) { this.coach = coach; }

    public Integer getBerthNumber() { return berthNumber; }
    public void setBerthNumber(Integer berthNumber) { this.berthNumber = berthNumber; }

    public String getBerthLabel() { return berthLabel; }
    public void setBerthLabel(String berthLabel) { this.berthLabel = berthLabel; }

    public BerthType getBerthType() { return berthType; }
    public void setBerthType(BerthType berthType) { this.berthType = berthType; }

    public Integer getBayNumber() { return bayNumber; }
    public void setBayNumber(Integer bayNumber) { this.bayNumber = bayNumber; }

    public Integer getPositionInBay() { return positionInBay; }
    public void setPositionInBay(Integer positionInBay) { this.positionInBay = positionInBay; }

    public boolean isWindow() { return window; }
    public void setWindow(boolean window) { this.window = window; }

    public OperationalStatus getOperationalStatus() { return operationalStatus; }
    public void setOperationalStatus(OperationalStatus operationalStatus) { this.operationalStatus = operationalStatus; }
}
