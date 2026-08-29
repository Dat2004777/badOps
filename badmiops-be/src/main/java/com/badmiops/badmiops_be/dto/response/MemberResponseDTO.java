package com.badmiops.badmiops_be.dto.response;

import java.time.LocalDateTime;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class MemberResponseDTO {

    private Long id;
    private String fullName;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
