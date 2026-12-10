package com.careergraph.service;

import com.careergraph.model.CandidateClaim;
import com.careergraph.model.Resume;
import com.careergraph.repository.CandidateClaimRepository;
import com.careergraph.repository.ResumeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
public class ResumeService {

    @Autowired
    private ResumeRepository resumeRepository;

    @Autowired
    private CandidateClaimRepository claimRepository;

    @Autowired
    private MlClientService mlClientService;

    @Transactional
    public Resume processAndSaveResume(UUID candidateId, String fileName, String fileType, String rawText) {
        Resume resume = Resume.builder()
                .candidateId(candidateId)
                .fileName(fileName)
                .fileType(fileType)
                .rawText(rawText)
                .parsingStatus("COMPLETED")
                .build();

        resume = resumeRepository.save(resume);

        // Invoke ML parsing service
        Map<String, Object> parseResult = mlClientService.parseResume(fileName, rawText);

        @SuppressWarnings("unchecked")
        List<Map<String, Object>> claimsData = (List<Map<String, Object>>) parseResult.get("claims");

        if (claimsData != null) {
            for (Map<String, Object> cMap : claimsData) {
                CandidateClaim claim = CandidateClaim.builder()
                        .candidateId(candidateId)
                        .resumeId(resume.getId())
                        .sourceSection((String) cMap.getOrDefault("section", "GENERAL"))
                        .sentenceText((String) cMap.get("sentence_text"))
                        .extractedSkillName((String) cMap.get("extracted_skill"))
                        .confidenceScore(((Number) cMap.getOrDefault("confidence_score", 0.85)).doubleValue())
                        .build();

                claimRepository.save(claim);
            }
        }

        return resume;
    }

    public List<Resume> getResumesForCandidate(UUID candidateId) {
        return resumeRepository.findByCandidateId(candidateId);
    }
}
