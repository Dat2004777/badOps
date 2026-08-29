package com.badmiops.badmiops_be.model;

import java.math.BigDecimal;
import java.math.BigInteger;
import java.time.LocalDateTime;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.SQLDelete;
import org.hibernate.annotations.SQLRestriction;
import org.hibernate.annotations.UpdateTimestamp;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Entity
@Table(name = "shuttles")
@SQLDelete(sql = "UPDATE shuttles SET is_deleted = true WHERE id = ?")
@SQLRestriction("is_deleted = false")
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Shuttle {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "shuttle_name", nullable = false, length = 50)
    private String shuttleName;

    // Số lượng quả cầu còn lại trong kho (Đơn vị: Quả)
    @Column(name = "remaining_quantity", nullable = false)
    @Builder.Default
    private Integer remainingQuantity = 0;

    // Giá nhập 1 ống cầu (VNĐ)
    @Column(name = "tube_import_price", nullable = false)
    private BigInteger tubeImportPrice;

    // Giá thu vào 1 quả cầu (VNĐ)
    @Column(name = "piece_cost_price", nullable = false)
    private BigInteger pieceCostPrice;

    // Giá bán ra 1 quả cầu cho khách/ bạn bè (VNĐ)
    @Column(name = "piece_sell_price")
    private BigInteger pieceSellPrice;

    // Quy cách đóng gói: Mặc định 12 quả/ ống (Dùng để quy đổi nếu nhập theo ống)
    @Column(name = "pieces_per_tube", nullable = false)
    @Builder.Default
    private Integer piecesPerTube = 12;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    @Builder.Default
    private ShuttleStatus status = ShuttleStatus.IN_USE;

    @Column(name = "is_deleted", nullable = false)
    @Builder.Default
    private Boolean isDeleted = false;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    public enum ShuttleStatus {
        IN_USE, // Đang sử dụng
        STOPPED // Đã dừng
    }
}
