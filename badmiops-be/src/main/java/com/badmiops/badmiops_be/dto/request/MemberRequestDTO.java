package com.badmiops.badmiops_be.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class MemberRequestDTO {

    @NotBlank(message = "Tên thành viên không được để trống")
    @Size(max = 100, message = " Tên không được vượt quá 100 ký tự")
    private String fullName;

}
