package com.mentor.dto;

import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CodeSyncDto {
    private String sessionId;
    private String code;
    private String language;
    private String updatedBy;
    private String updatedById;
    private long timestamp;
}
