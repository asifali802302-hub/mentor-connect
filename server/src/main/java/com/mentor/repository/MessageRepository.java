package com.mentor.repository;

import com.mentor.model.Message;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MessageRepository extends JpaRepository<Message, String> {
    List<Message> findBySessionIdOrderByCreatedAtAsc(String sessionId);
}
