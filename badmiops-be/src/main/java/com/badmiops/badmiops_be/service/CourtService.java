package com.badmiops.badmiops_be.service;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.badmiops.badmiops_be.dto.request.court.CourtCreateRequestDTO;
import com.badmiops.badmiops_be.dto.request.court.CourtUpdateRequestDTO;
import com.badmiops.badmiops_be.dto.response.CourtResponseDTO;
import com.badmiops.badmiops_be.model.Court;
import com.badmiops.badmiops_be.repository.CourtRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class CourtService {

    private final CourtRepository courtRepository;

    @Transactional
    public CourtResponseDTO createCourt(CourtCreateRequestDTO request) {
        Court court = Court.builder()
                .courtName(request.getCourtName())
                .pricePerHour(request.getPricePerHour())
                .status(Court.CourtStatus.IN_USE)
                .build();

        return mapToResponse(courtRepository.save(court));
    }

    public CourtResponseDTO getCourtById(Long id) {
        Court court = findCourtByIdOrThrow(id);
        return mapToResponse(court);
    }

    public List<CourtResponseDTO> getAllCourts() {
        return courtRepository.findAll().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public CourtResponseDTO updateCourt(Long id, CourtUpdateRequestDTO request) {
        Court court = findCourtByIdOrThrow(id);

        court.setCourtName(request.getCourtName());
        court.setPricePerHour(request.getPricePerHour());
        if (request.getStatus() != null) {
            court.setStatus(request.getStatus());
        }

        return mapToResponse(courtRepository.save(court));
    }

    @Transactional
    public CourtResponseDTO deleteCourt(Long id) {
        Court court = findCourtByIdOrThrow(id);
        courtRepository.delete(court);
        return mapToResponse(court);
    }

    private Court findCourtByIdOrThrow(Long id) {
        return courtRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy sân với ID: " + id));
    }

    private CourtResponseDTO mapToResponse(Court court) {
        return CourtResponseDTO.builder()
                .id(court.getId())
                .courtName(court.getCourtName())
                .pricePerHour(court.getPricePerHour())
                .status(court.getStatus())
                .createdAt(court.getCreatedAt())
                .updatedAt(court.getUpdatedAt())
                .build();
    }

}
