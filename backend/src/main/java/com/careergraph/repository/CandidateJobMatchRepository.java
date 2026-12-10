package com.careergraph.repository;

import com.careergraph.model.CandidateJobMatch;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface CandidateJobMatchRepository extends JpaRepository<CandidateJobMatch, UUID> {
    Optional<CandidateJobMatch> findByCandidateIdAndJobId(UUID candidateId, UUID jobId);
}
