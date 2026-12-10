package com.careergraph.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.ZonedDateTime;
import java.util.UUID;

@Entity
@Table(name = "evidence")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Evidence {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private UUID id;

    @Column(name = "candidate_id", nullable = false)
    private UUID candidateId;

    @Column(name = "claim_id")
    private UUID claimId;

    @Column(name = "skill_id", nullable = false)
    private UUID skillId;

    @Column(name = "evidence_type", nullable = false)
    private String evidenceType; // DIRECT, INDIRECT, INFERRED, UNSUPPORTED

    @Column(name = "strength_score", nullable = false)
    private Double strengthScore;

    @Column(name = "created_at")
    private ZonedDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = ZonedDateTime.now();
    }
}
