package com.mentor.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

@Entity
@Table(name = "code_snapshots")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CodeSnapshot {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @Column(nullable = false, unique = true)
    private String sessionId;

    @Column(nullable = false)
    @Builder.Default
    private String language = "java";

    @Column(nullable = false, columnDefinition = "TEXT")
    private String code;

    private String updatedBy;

    @Builder.Default
    private Instant updatedAt = Instant.now();
}
