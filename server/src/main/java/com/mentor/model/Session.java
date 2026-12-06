package com.mentor.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

@Entity
@Table(name = "sessions")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Session {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @Column(nullable = false, unique = true)
    private String sessionCode;

    @Column(nullable = false)
    private String title;

    private String mentorId;
    private String mentorName;

    private String studentId;
    private String studentName;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private SessionStatus status = SessionStatus.WAITING;

    @Column(nullable = false)
    @Builder.Default
    private String language = "java";

    @Builder.Default
    private Instant createdAt = Instant.now();

    private Instant endedAt;
}
