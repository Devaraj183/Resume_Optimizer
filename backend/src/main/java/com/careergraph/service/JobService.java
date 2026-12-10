package com.careergraph.service;

import com.careergraph.dto.JobCreateRequest;
import com.careergraph.model.Job;
import com.careergraph.model.JobRequirement;
import com.careergraph.repository.JobRepository;
import com.careergraph.repository.JobRequirementRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
public class JobService {

    @Autowired
    private JobRepository jobRepository;

    @Autowired
    private JobRequirementRepository requirementRepository;

    @Autowired
    private MlClientService mlClientService;

    @Transactional
    public Job createJob(JobCreateRequest request) {
        Job job = Job.builder()
                .title(request.getTitle())
                .company(request.getCompany())
                .location(request.getLocation())
                .description(request.getDescription())
                .minYearsExperience(request.getMinYearsExperience())
                .build();

        job = jobRepository.save(job);

        // Parse requirements via ML service
        @SuppressWarnings("unchecked")
        Map<String, Object> parseResult = mlClientService.parseJob(request.getTitle(), request.getDescription());
        @SuppressWarnings("unchecked")
        List<Map<String, Object>> parsedReqs = (List<Map<String, Object>>) parseResult.getOrDefault("requirements", new ArrayList<>());

        for (Map<String, Object> reqMap : parsedReqs) {
            JobRequirement req = JobRequirement.builder()
                    .jobId(job.getId())
                    .skillName((String) reqMap.get("skill"))
                    .category((String) reqMap.getOrDefault("category", "GENERAL"))
                    .importance((String) reqMap.getOrDefault("importance", "MEDIUM"))
                    .requirementType((String) reqMap.getOrDefault("requirement_type", "REQUIRED"))
                    .rawSentence((String) reqMap.get("raw_sentence"))
                    .build();

            requirementRepository.save(req);
        }

        return job;
    }

    public List<Job> getAllJobs() {
        return jobRepository.findAll();
    }

    public Job getJobById(UUID jobId) {
        return jobRepository.findById(jobId)
                .orElseThrow(() -> new IllegalArgumentException("Job posting not found: " + jobId));
    }

    public List<JobRequirement> getJobRequirements(UUID jobId) {
        return requirementRepository.findByJobId(jobId);
    }
}
