package com.careergraph.repository;

import com.careergraph.model.CandidateClaim;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface CandidateClaimRepository extends JpaRepository<CandidateClaim, UUID> {
    List<CandidateClaim> findByCandidateId(UUID candidateId);
}
