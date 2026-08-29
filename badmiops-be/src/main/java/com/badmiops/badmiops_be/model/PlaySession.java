package com.badmiops.badmiops_be.model;

import java.math.BigInteger;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Entity
@Table(name = "play_sessions")
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PlaySession {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "court_id", nullable = false)
    private Court court;

    @Column(name = "start_time", nullable = false)
    private LocalDateTime startTime;

    @Column(name = "end_time")
    private LocalDateTime endTime;

    @ManyToMany
    @JoinTable(name = "play_session_members", joinColumns = @JoinColumn(name = "session_id"), inverseJoinColumns = @JoinColumn(name = "member_id"))
    @Builder.Default
    private List<Member> listMembers = new ArrayList<>();

    @Column(name = "shuttlecocks_used")
    @Builder.Default
    private Integer shuttlecocksUsed = 0;

    @Column(name = "total_court_fee")
    private BigInteger totalCourtFee;

    @Column(name = "total_shuttlecock_fee")
    private BigInteger totalShuttlecockFee;

    @Column(name = "total_service_fee")
    private BigInteger totalServiceFee;

    @Column(name = "grand_total")
    private BigInteger grandTotal;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}
