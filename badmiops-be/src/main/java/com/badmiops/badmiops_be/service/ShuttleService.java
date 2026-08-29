package com.badmiops.badmiops_be.service;

import java.math.BigDecimal;
import java.math.BigInteger;
import java.math.RoundingMode;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.badmiops.badmiops_be.dto.request.Shuttle.ShuttleCreateRequestDTO;
import com.badmiops.badmiops_be.dto.request.Shuttle.ShuttleUpdateRequestDTO;
import com.badmiops.badmiops_be.dto.response.ShuttleResponseDTO;
import com.badmiops.badmiops_be.model.Shuttle;
import com.badmiops.badmiops_be.repository.ShuttleRepository;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ShuttleService {

    private final ShuttleRepository shuttleRepository;

    @Transactional
    public ShuttleResponseDTO createShuttle(ShuttleCreateRequestDTO request) {
        int piecesPerTube = (request.getPiecesPerTube() != null && request.getPiecesPerTube() > 0)
                ? request.getPiecesPerTube()
                : 12;

        // Tự động tính giá vốn 1 quả = giá ống / số quả trong ống
        BigInteger pieceCostPrice = calculatePieceCostPrice(request.getTubeImportPrice(), piecesPerTube);

        Shuttle shuttle = Shuttle.builder()
                .shuttleName(request.getShuttleName())
                .remainingQuantity(request.getRemainingQuantity())
                .tubeImportPrice(request.getTubeImportPrice())
                .pieceCostPrice(pieceCostPrice)
                .pieceSellPrice(null) // Chưa có giá bán, người dùng sẽ cập nhật sau
                .piecesPerTube(piecesPerTube)
                .status(Shuttle.ShuttleStatus.IN_USE)
                .build();

        return mapToResponse(shuttleRepository.save(shuttle));
    }

    public ShuttleResponseDTO getShuttleById(Long id) {
        Shuttle shuttle = shuttleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy loại cầu ID: " + id));
        return mapToResponse(shuttle);
    }

    public List<ShuttleResponseDTO> getAllShuttles() {
        return shuttleRepository.findAll().stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    @Transactional
    public ShuttleResponseDTO updateShuttle(Long id, ShuttleUpdateRequestDTO request) {
        Shuttle shuttle = shuttleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy loại cầu ID: " + id));

        int piecesPerTube = (request.getPiecesPerTube() != null && request.getPiecesPerTube() > 0)
                ? request.getPiecesPerTube()
                : shuttle.getPiecesPerTube();

        // Cập nhật lại giá vốn nếu người dùng sửa giá nhập ống
        BigInteger pieceCostPrice = calculatePieceCostPrice(request.getTubeImportPrice(), piecesPerTube);

        shuttle.setShuttleName(request.getShuttleName());
        shuttle.setRemainingQuantity(request.getRemainingQuantity());
        shuttle.setTubeImportPrice(request.getTubeImportPrice());
        shuttle.setPieceCostPrice(pieceCostPrice);
        shuttle.setPieceSellPrice(request.getPieceSellPrice()); // Cập nhật giá bán ra
        shuttle.setPiecesPerTube(piecesPerTube);

        if (request.getStatus() != null) {
            shuttle.setStatus(request.getStatus());
        }

        return mapToResponse(shuttleRepository.save(shuttle));
    }

    @Transactional
    public ShuttleResponseDTO deleteShuttle(Long id) {
        Shuttle shuttle = shuttleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy loại cầu ID: " + id));
        shuttleRepository.delete(shuttle);
        return mapToResponse(shuttle);
    }

    private ShuttleResponseDTO mapToResponse(Shuttle shuttle) {
        BigInteger pieceProfit = null;
        if (shuttle.getPieceSellPrice() != null && shuttle.getPieceCostPrice() != null) {
            pieceProfit = shuttle.getPieceSellPrice().subtract(shuttle.getPieceCostPrice());
        }

        return ShuttleResponseDTO.builder()
                .id(shuttle.getId())
                .shuttleName(shuttle.getShuttleName())
                .remainingQuantity(shuttle.getRemainingQuantity())
                .tubeImportPrice(shuttle.getTubeImportPrice())
                .pieceCostPrice(shuttle.getPieceCostPrice())
                .pieceSellPrice(shuttle.getPieceSellPrice())
                .pieceProfit(pieceProfit) // Gán tiền lãi mỗi quả kỳ vọng
                .piecesPerTube(shuttle.getPiecesPerTube())
                .status(shuttle.getStatus())
                .createdAt(shuttle.getCreatedAt())
                .updatedAt(shuttle.getUpdatedAt())
                .build();
    }

    private BigInteger calculatePieceCostPrice(BigInteger tubeImportPrice, int piecesPerTube) {
        return new BigDecimal(tubeImportPrice)
                .divide(BigDecimal.valueOf(piecesPerTube), 0, RoundingMode.HALF_UP).toBigInteger();
    }
}
