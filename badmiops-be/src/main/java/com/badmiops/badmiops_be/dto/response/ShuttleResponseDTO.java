package com.badmiops.badmiops_be.dto.response;

import java.math.BigDecimal;
import java.math.BigInteger;
import java.time.LocalDateTime;

import com.badmiops.badmiops_be.model.Shuttle.ShuttleStatus;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ShuttleResponseDTO {

    private Long id;
    private String shuttleName;
    private Integer remainingQuantity;
    private BigInteger tubeImportPrice;
    private BigInteger pieceCostPrice;
    private BigInteger pieceSellPrice;
    private BigInteger pieceProfit;
    private Integer piecesPerTube;
    private ShuttleStatus status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
