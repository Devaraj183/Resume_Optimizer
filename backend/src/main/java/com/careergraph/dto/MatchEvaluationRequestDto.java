package com.careergraph.dto;

import lombok.Data;
import java.util.UUID;

@Data
public class MatchEvaluationRequestDto {
    private UUID candidateId;
    private UUID jobId;
    private String baselineMode = "HYBRID_RANKER";
}
