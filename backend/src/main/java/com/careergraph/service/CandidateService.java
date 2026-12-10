package com.careergraph.service;

import com.careergraph.model.CandidateClaim;
import com.careergraph.model.CandidateProfile;
import com.careergraph.repository.CandidateClaimRepository;
import com.careergraph.repository.CandidateProfileRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class CandidateService {

    @Autowired
    private CandidateProfileRepository profileRepository;

    @Autowired
    private CandidateClaimRepository claimRepository;

    public CandidateProfile getProfileByUserId(UUID userId) {
        return profileRepository.findByUserId(userId)
                .orElseThrow(() -> new IllegalArgumentException("Profile not found for user ID: " + userId));
    }

    public CandidateProfile getProfileById(UUID id) {
        return profileRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Candidate profile not found: " + id));
    }

    public Map<String, Object> getCandidateSummary(UUID candidateId) {
        CandidateProfile profile = getProfileById(candidateId);
        List<CandidateClaim> claims = claimRepository.findByCandidateId(candidateId);

        Set<String> skills = new HashSet<>();
        for (CandidateClaim c : claims) {
            if (c.getExtractedSkillName() != null) {
                skills.add(c.getExtractedSkillName());
            }
        }

        return Map.of(
                "candidateId", profile.getId(),
                "fullName", profile.getUser() != null ? profile.getUser().getFullName() : "Candidate",
                "headline", profile.getHeadline(),
                "yearsExperience", profile.getYearsOfExperience(),
                "skills", new ArrayList<>(skills),
                "claimsCount", claims.size(),
                "claims", claims
        );
    }
}
