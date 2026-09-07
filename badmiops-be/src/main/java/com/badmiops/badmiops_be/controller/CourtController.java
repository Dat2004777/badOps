package com.badmiops.badmiops_be.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.badmiops.badmiops_be.dto.request.court.CourtCreateRequestDTO;
import com.badmiops.badmiops_be.dto.request.court.CourtUpdateRequestDTO;
import com.badmiops.badmiops_be.dto.response.CourtResponseDTO;
import com.badmiops.badmiops_be.service.CourtService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/courts")
@RequiredArgsConstructor
@Tag(name = "Court Management", description = "APIs quản lý danh mục sân cầu lông")
public class CourtController {
    
    private final CourtService courtService;

    @PostMapping
    @Operation(summary = "Tạo sân mới")
    public ResponseEntity<CourtResponseDTO> createCourt(@Valid @RequestBody CourtCreateRequestDTO request) {
        CourtResponseDTO response = courtService.createCourt(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    @Operation(summary = "Lấy danh sách tất cả các sân")
    public ResponseEntity<List<CourtResponseDTO>> getAllCourts() {
        return ResponseEntity.ok(courtService.getAllCourts());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Lấy thông tin chi tiết sân theo ID")
    public ResponseEntity<CourtResponseDTO> getCourtById(@PathVariable Long id) {
        return ResponseEntity.ok(courtService.getCourtById(id));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Cập nhật thông tin sân")
    public ResponseEntity<CourtResponseDTO> updateCourt(
            @PathVariable Long id,
            @Valid @RequestBody CourtUpdateRequestDTO request) {
        return ResponseEntity.ok(courtService.updateCourt(id, request));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Xóa mềm sân")
    public ResponseEntity<CourtResponseDTO> deleteCourt(@PathVariable Long id) {
        return ResponseEntity.ok(courtService.deleteCourt(id));
    }
}
