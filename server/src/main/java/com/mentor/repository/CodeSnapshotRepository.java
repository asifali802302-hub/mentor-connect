package com.mentor.repository;

import com.mentor.model.CodeSnapshot;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface CodeSnapshotRepository extends JpaRepository<CodeSnapshot, String> {
    Optional<CodeSnapshot> findBySessionId(String sessionId);
}
