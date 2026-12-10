package com.careergraph.controller;

import com.careergraph.model.Resume;
import com.careergraph.service.ResumeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/v1/resumes")
public class ResumeController {

    @Autowired
    private ResumeService resumeService;

    @PostMapping("/upload")
    public ResponseEntity<Resume> uploadResume(@RequestBody Map<String, String> body) {
        UUID candidateId = UUID.fromString(body.get("candidateId"));
        String fileName = body.getOrDefault("fileName", "resume.txt");
        String fileType = body.getOrDefault("fileType", "TXT");
        String rawText = body.getOrDefault("rawText", "");

        Resume resume = resumeService.processAndSaveResume(candidateId, fileName, fileType, rawText);
        return ResponseEntity.ok(resume);
    }

    @GetMapping("/candidate/{candidateId}")
    public ResponseEntity<List<Resume>> getCandidateResumes(@PathVariable UUID candidateId) {
        return ResponseEntity.ok(resumeService.getResumesForCandidate(candidateId));
    }
}
