package com.badmiops.badmiops_be.dto.request.court;

import java.math.BigInteger;

import com.badmiops.badmiops_be.model.Court.CourtStatus;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class CourtUpdateRequestDTO {

    @NotBlank(message = "Tên sân không được để trống")
    @Size(max = 50, message = "Tên sân tối đa 50 ký tự")
    private String courtName;

    @NotNull(message = "Giá thuê mỗi giờ không được để trống")
    @Min(value = 0, message = "Giá thuê phải lớn hơn hoặc bằng 0")
    private BigInteger pricePerHour;

    private CourtStatus status;
}
