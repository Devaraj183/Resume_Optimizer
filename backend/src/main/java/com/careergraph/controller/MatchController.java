package com.careergraph.controller;

import com.careergraph.dto.MatchEvaluationRequestDto;
import com.careergraph.service.MatchingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/v1/matches")
public class MatchController {

    @Autowired
    private MatchingService matchingService;

    @PostMapping("/evaluate")
    public ResponseEntity<Map<String, Object>> evaluateMatch(@RequestBody MatchEvaluationRequestDto request) {
        Map<String, Object> result = matchingService.evaluateMatch(
                request.getCandidateId(),
                request.getJobId(),
                request.getBaselineMode()
        );
        return ResponseEntity.ok(result);
    }
}
