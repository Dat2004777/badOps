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

import com.badmiops.badmiops_be.dto.request.shuttle.ShuttleCreateRequestDTO;
import com.badmiops.badmiops_be.dto.request.shuttle.ShuttleUpdateRequestDTO;
import com.badmiops.badmiops_be.dto.response.ShuttleResponseDTO;
import com.badmiops.badmiops_be.service.ShuttleService;

import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/shuttles")
@RequiredArgsConstructor
@Tag(name = "Shuttle Management", description = "APIs quản lý danh sách và trạng thái cầu")
public class ShuttleController {

    private final ShuttleService shuttleService;

    @GetMapping
    public ResponseEntity<List<ShuttleResponseDTO>> getAllShuttles() {
        return ResponseEntity.ok(shuttleService.getAllShuttles());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ShuttleResponseDTO> getShuttleById(@PathVariable Long id) {
        return ResponseEntity.ok(shuttleService.getShuttleById(id));
    }

    @PostMapping
    public ResponseEntity<ShuttleResponseDTO> createShuttle(@Valid @RequestBody ShuttleCreateRequestDTO request) {
        ShuttleResponseDTO res = shuttleService.createShuttle(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(res);
    }

    @PutMapping("/{id}")
    public ResponseEntity<ShuttleResponseDTO> updateShuttle(
            @PathVariable Long id,
            @Valid @RequestBody ShuttleUpdateRequestDTO request) {
        return ResponseEntity.ok(shuttleService.updateShuttle(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ShuttleResponseDTO> deleteShuttle(@PathVariable Long id) {
        return ResponseEntity.ok(shuttleService.deleteShuttle(id));
    }
}
