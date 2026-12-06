package com.mentor.repository;

import com.mentor.model.Session;
import com.mentor.model.SessionStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface SessionRepository extends JpaRepository<Session, String> {
    Optional<Session> findBySessionCode(String sessionCode);
    List<Session> findByMentorIdOrStudentIdOrderByCreatedAtDesc(String mentorId, String studentId);
    List<Session> findByStatusOrderByCreatedAtDesc(SessionStatus status);
    List<Session> findAllByOrderByCreatedAtDesc();
}
