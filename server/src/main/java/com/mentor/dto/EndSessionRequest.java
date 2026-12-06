package com.mentor.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class EndSessionRequest {
    @NotBlank(message = "Session ID is required")
    private String sessionId;
}
