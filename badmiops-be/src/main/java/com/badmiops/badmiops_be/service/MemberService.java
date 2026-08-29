package com.badmiops.badmiops_be.service;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.badmiops.badmiops_be.dto.request.MemberRequestDTO;
import com.badmiops.badmiops_be.dto.response.MemberResponseDTO;
import com.badmiops.badmiops_be.model.Member;
import com.badmiops.badmiops_be.repository.MemberRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class MemberService {

    private final MemberRepository memberRepository;

    @Transactional
    public MemberResponseDTO createMember(MemberRequestDTO request) {
        Member member = Member.builder().fullName(request.getFullName()).build();
        return mapToResponse(memberRepository.save(member));
    }

    @Transactional
    public MemberResponseDTO deleteMember(Long id) {
        Member member = memberRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy thành viên ID: " + id));
        member.setIsDeleted(true);
        Member savedMember = memberRepository.save(member);
        return mapToResponse(savedMember);
    }

    @Transactional
    public MemberResponseDTO updateMember(Long id, MemberRequestDTO request) {
        Member member = memberRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy thành viên ID: " + id));
        member.setFullName(request.getFullName());
        return mapToResponse(memberRepository.save(member));
    }

    public List<MemberResponseDTO> getAllMembers() {
        return memberRepository.findAll().stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    public MemberResponseDTO getMemberById(Long id) {
        Member member = memberRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy thành viên ID: " + id));
        return mapToResponse(member);
    }

    private MemberResponseDTO mapToResponse(Member member) {
        return MemberResponseDTO.builder()
                .id(member.getId())
                .fullName(member.getFullName())
                .createdAt(member.getCreatedAt())
                .build();
    }
}
