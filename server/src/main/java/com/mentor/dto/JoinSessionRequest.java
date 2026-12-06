package com.mentor.dto;

import lombok.Data;

@Data
public class JoinSessionRequest {
    private String sessionId;
    private String sessionCode;
}
