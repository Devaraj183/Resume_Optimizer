package com.careergraph.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.ZonedDateTime;
import java.util.UUID;

@Entity
@Table(name = "candidate_job_matches")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CandidateJobMatch {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private UUID id;

    @Column(name = "candidate_id", nullable = false)
    private UUID candidateId;

    @Column(name = "job_id", nullable = false)
    private UUID jobId;

    @Column(name = "overall_match_score", nullable = false)
    private Double overallMatchScore;

    @Column(name = "supported_count", nullable = false)
    private Integer supportedCount;

    @Column(name = "partially_supported_count", nullable = false)
    private Integer partiallySupportedCount;

    @Column(name = "unsupported_count", nullable = false)
    private Integer unsupportedCount;

    @Column(name = "match_payload_json", nullable = false, columnDefinition = "TEXT")
    private String matchPayloadJson;

    @Column(name = "created_at")
    private ZonedDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = ZonedDateTime.now();
    }
}
