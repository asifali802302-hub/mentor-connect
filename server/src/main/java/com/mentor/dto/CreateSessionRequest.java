package com.mentor.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CreateSessionRequest {
    @NotBlank(message = "Session title is required")
    private String title;
    private String language = "java";
}
