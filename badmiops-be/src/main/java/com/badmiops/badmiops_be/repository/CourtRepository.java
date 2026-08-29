package com.badmiops.badmiops_be.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.badmiops.badmiops_be.model.Court;

@Repository
public interface CourtRepository extends JpaRepository<Court, Long> {

}
