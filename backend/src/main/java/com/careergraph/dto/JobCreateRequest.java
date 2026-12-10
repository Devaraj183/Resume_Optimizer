package com.careergraph.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class JobCreateRequest {
    @NotBlank
    private String title;

    @NotBlank
    private String company;

    private String location;

    @NotBlank
    private String description;

    private Double minYearsExperience = 0.0;
}
