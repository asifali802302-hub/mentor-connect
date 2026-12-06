package com.mentor.dto;

import lombok.*;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SessionDetailResponse {
    private SessionDto session;
    private CodeSyncDto codeSnapshot;
    private List<ChatMessageDto> messages;
}
