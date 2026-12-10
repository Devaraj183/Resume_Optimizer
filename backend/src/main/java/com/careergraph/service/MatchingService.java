package com.careergraph.service;

import com.careergraph.model.CandidateClaim;
import com.careergraph.model.CandidateJobMatch;
import com.careergraph.model.JobRequirement;
import com.careergraph.repository.CandidateClaimRepository;
import com.careergraph.repository.CandidateJobMatchRepository;
import com.careergraph.repository.JobRequirementRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
public class MatchingService {

    @Autowired
    private CandidateClaimRepository claimRepository;

    @Autowired
    private JobRequirementRepository requirementRepository;

    @Autowired
    private CandidateJobMatchRepository matchRepository;

    @Autowired
    private MlClientService mlClientService;

    private final ObjectMapper objectMapper = new ObjectMapper();

    @Transactional
    public Map<String, Object> evaluateMatch(UUID candidateId, UUID jobId, String baselineMode) {
        List<CandidateClaim> claims = claimRepository.findByCandidateId(candidateId);
        List<JobRequirement> requirements = requirementRepository.findByJobId(jobId);

        List<Map<String, Object>> claimsList = new ArrayList<>();
        Set<String> skillsSet = new HashSet<>();

        for (CandidateClaim c : claims) {
            Map<String, Object> cMap = new HashMap<>();
            cMap.put("claim_id", c.getId().toString());
            cMap.put("section", c.getSourceSection());
            cMap.put("sentence_text", c.getSentenceText());
            cMap.put("extracted_skill", c.getExtractedSkillName());
            cMap.put("confidence_score", c.getConfidenceScore());
            claimsList.add(cMap);

            if (c.getExtractedSkillName() != null) {
                skillsSet.add(c.getExtractedSkillName());
            }
        }

        List<Map<String, Object>> reqsList = new ArrayList<>();
        for (JobRequirement r : requirements) {
            Map<String, Object> rMap = new HashMap<>();
            rMap.put("req_id", r.getId().toString());
            rMap.put("skill", r.getSkillName());
            rMap.put("category", r.getCategory());
            rMap.put("importance", r.getImportance());
            rMap.put("requirement_type", r.getRequirementType());
            rMap.put("raw_sentence", r.getRawSentence());
            reqsList.add(rMap);
        }

        // Call ML microservice
        Map<String, Object> mlResult = mlClientService.evaluateMatch(claimsList, new ArrayList<>(skillsSet), reqsList, baselineMode);

        @SuppressWarnings("unchecked")
        Map<String, Object> gapReport = (Map<String, Object>) mlResult.get("gap_report");
        Double overallScore = ((Number) gapReport.getOrDefault("overall_coverage_pct", 0.0)).doubleValue();
        Integer suppCount = ((Number) gapReport.getOrDefault("supported_count", 0)).intValue();
        Integer partCount = ((Number) gapReport.getOrDefault("partially_supported_count", 0)).intValue();
        Integer unsuppCount = ((Number) gapReport.getOrDefault("unsupported_count", 0)).intValue();

        String payloadJson;
        try {
            payloadJson = objectMapper.writeValueAsString(mlResult);
        } catch (Exception e) {
            payloadJson = "{}";
        }

        CandidateJobMatch match = matchRepository.findByCandidateIdAndJobId(candidateId, jobId)
                .orElse(CandidateJobMatch.builder().candidateId(candidateId).jobId(jobId).build());

        match.setOverallMatchScore(overallScore);
        match.setSupportedCount(suppCount);
        match.setPartiallySupportedCount(partCount);
        match.setUnsupportedCount(unsuppCount);
        match.setMatchPayloadJson(payloadJson);

        matchRepository.save(match);

        return mlResult;
    }
}
