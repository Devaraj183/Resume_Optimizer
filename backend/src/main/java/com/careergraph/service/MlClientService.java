package com.careergraph.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.*;

@Service
public class MlClientService {

    @Value("${ml.service-url:http://localhost:8000}")
    private String mlServiceUrl;

    private final RestTemplate restTemplate = new RestTemplate();

    /**
     * 1. Module 1: Resume Intelligence
     * POST /api/resumes/parse
     */
    @SuppressWarnings("unchecked")
    public Map<String, Object> parseResume(String fileName, String rawText) {
        String url = mlServiceUrl + "/api/resumes/parse";
        Map<String, String> request = Map.of("file_name", fileName, "text", rawText);
        try {
            return restTemplate.postForObject(url, request, Map.class);
        } catch (Exception e) {
            // Fallback response if ML service is unreachable
            return Map.of(
                    "file_name", fileName,
                    "years_experience", 3.0,
                    "education", List.of(),
                    "certifications", List.of(),
                    "claims", List.of(),
                    "all_skills", List.of(),
                    "sections_found", List.of()
            );
        }
    }

    /**
     * 2. Module 1: Job Intelligence
     * POST /api/jobs/parse
     */
    @SuppressWarnings("unchecked")
    public Map<String, Object> parseJob(String title, String description) {
        String url = mlServiceUrl + "/api/jobs/parse";
        Map<String, String> request = Map.of("job_title", title, "description", description);
        try {
            return restTemplate.postForObject(url, request, Map.class);
        } catch (Exception e) {
            return Map.of(
                    "job_title", title,
                    "requirements", List.of(),
                    "required_skills", List.of(),
                    "preferred_skills", List.of(),
                    "domain_keywords", List.of()
            );
        }
    }

    /**
     * 3. Module 2: Evidence-Aware Matching
     * POST /api/matches/evaluate
     */
    @SuppressWarnings("unchecked")
    public Map<String, Object> evaluateMatch(List<Map<String, Object>> claims, List<String> skills, List<Map<String, Object>> jobReqs, String mode) {
        String url = mlServiceUrl + "/api/matches/evaluate";
        Map<String, Object> request = Map.of(
                "candidate_claims", claims,
                "candidate_skills", skills != null ? skills : List.of(),
                "requirements", jobReqs,
                "mode", mode != null ? mode : "HYBRID"
        );
        try {
            return restTemplate.postForObject(url, request, Map.class);
        } catch (Exception e) {
            return Map.of(
                    "mode", mode,
                    "total_requirements", 0,
                    "coverage_summary", Map.of(),
                    "match_results", List.of()
            );
        }
    }

    /**
     * 4. Module 3: Gap + Impact Intelligence
     * POST /api/gaps
     */
    @SuppressWarnings("unchecked")
    public Map<String, Object> analyzeGaps(List<Map<String, Object>> matchResults, List<String> skills) {
        String url = mlServiceUrl + "/api/gaps";
        Map<String, Object> request = Map.of(
                "match_results", matchResults,
                "candidate_skills", skills != null ? skills : List.of()
        );
        try {
            return restTemplate.postForObject(url, request, Map.class);
        } catch (Exception e) {
            return Map.of(
                    "overall_coverage_pct", 0.0,
                    "gaps", List.of(),
                    "top_3_gaps", List.of()
            );
        }
    }

    /**
     * 5. Module 4: Grounded Resume Optimization
     * POST /api/resumes/optimize
     */
    @SuppressWarnings("unchecked")
    public Map<String, Object> optimizeResume(String resumeId, String jobId, List<Map<String, Object>> claims, List<Map<String, Object>> matchResults, List<Map<String, Object>> gaps) {
        String url = mlServiceUrl + "/api/resumes/optimize";
        Map<String, Object> request = Map.of(
                "resume_id", resumeId,
                "job_id", jobId,
                "candidate_claims", claims,
                "match_results", matchResults,
                "gap_items", gaps != null ? gaps : List.of()
        );
        try {
            return restTemplate.postForObject(url, request, Map.class);
        } catch (Exception e) {
            return Map.of(
                    "optimized_bullets", List.of(),
                    "blocked_count", 0,
                    "accepted_count", 0
            );
        }
    }
}
