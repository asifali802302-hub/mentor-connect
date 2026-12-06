package com.mentor.dto;

import com.mentor.model.SessionStatus;
import lombok.*;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SessionDto {
    private String id;
    private String sessionCode;
    private String title;
    private String mentorId;
    private String mentorName;
    private String studentId;
    private String studentName;
    private SessionStatus status;
    private String language;
    private Instant createdAt;
    private Instant endedAt;
}
