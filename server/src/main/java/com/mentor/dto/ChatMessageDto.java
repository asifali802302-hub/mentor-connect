package com.mentor.dto;

import lombok.*;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ChatMessageDto {
    private String id;
    private String sessionId;
    private String senderId;
    private String senderName;
    private String senderRole;
    private String message;
    private Instant createdAt;
}
