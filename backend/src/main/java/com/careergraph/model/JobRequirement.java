package com.careergraph.model;

import jakarta.persistence.*;
import lombok.*;
import java.util.UUID;

@Entity
@Table(name = "job_requirements")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class JobRequirement {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private UUID id;

    @Column(name = "job_id", nullable = false)
    private UUID jobId;

    @Column(name = "skill_name", nullable = false)
    private String skillName;

    @Column(nullable = false)
    private String category;

    @Column(nullable = false)
    private String importance; // HIGH, MEDIUM, LOW

    @Column(name = "requirement_type", nullable = false)
    private String requirementType; // REQUIRED, PREFERRED

    @Column(name = "raw_sentence", columnDefinition = "TEXT")
    private String rawSentence;
}
