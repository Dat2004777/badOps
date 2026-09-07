package com.badmiops.badmiops_be.dto.request.shuttle;

import java.math.BigInteger;

import com.badmiops.badmiops_be.model.Shuttle.ShuttleStatus;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ShuttleUpdateRequestDTO {

    @NotBlank(message = "Tên loại cầu không được để trống")
    @Size(max = 50, message = "Tên loại cầu tối đa 50 ký tự")
    private String shuttleName;

    @NotNull(message = "Số lượng tồn kho không được để trống")
    @Min(value = 0, message = "Số lượng tồn kho phải lớn hơn hoặc bằng 0")
    private Integer remainingQuantity;

    @NotNull(message = "Giá nhập 1 ống không được để trống")
    @Min(value = 0, message = "Giá nhập ống phải lớn hơn hoặc bằng 0")
    private BigInteger tubeImportPrice;

    @Min(value = 0, message = "Giá bán ra mỗi quả phải lớn hơn hoặc bằng 0")
    private BigInteger pieceSellPrice;

    @Min(value = 1, message = "Quy cách đóng gói phải từ 1 quả/ ống trở lên")
    private Integer piecesPerTube;

    private ShuttleStatus status;

}
