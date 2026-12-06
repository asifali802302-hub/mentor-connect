package com.mentor.dto;

import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SignalMessageDto {
    private String sessionId;
    private String type; // offer, answer, ice-candidate, call-join, call-leave
    private String senderId;
    private String senderName;
    private Object sdp;
    private Object candidate;
}
