package com.badmiops.badmiops_be.dto.response;

import java.math.BigInteger;
import java.time.LocalDateTime;

import com.badmiops.badmiops_be.model.Court.CourtStatus;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CourtResponseDTO {

    private Long id;
    private String courtName;
    private BigInteger pricePerHour;
    private CourtStatus status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
