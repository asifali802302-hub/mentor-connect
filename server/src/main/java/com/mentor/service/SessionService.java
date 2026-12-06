package com.mentor.service;

import com.mentor.dto.*;
import com.mentor.model.*;
import com.mentor.repository.CodeSnapshotRepository;
import com.mentor.repository.MessageRepository;
import com.mentor.repository.SessionRepository;
import com.mentor.security.UserDetailsImpl;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.security.SecureRandom;
import java.time.Instant;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class SessionService {

    private final SessionRepository sessionRepository;
    private final MessageRepository messageRepository;
    private final CodeSnapshotRepository codeSnapshotRepository;
    private static final SecureRandom RANDOM = new SecureRandom();

    private static final Map<String, String> STARTER_CODE = Map.of(
            "java", """
                    import java.util.*;

                    public class Solution {
                        // Collaborative 1-on-1 Session Editor
                        public static int[] twoSum(int[] nums, int target) {
                            Map<Integer, Integer> seen = new HashMap<>();
                            for (int i = 0; i < nums.length; i++) {
                                int complement = target - nums[i];
                                if (seen.containsKey(complement)) {
                                    return new int[] { seen.get(complement), i };
                                }
                                seen.put(nums[i], i);
                            }
                            return new int[] {};
                        }

                        public static void main(String[] args) {
                            System.out.println(Arrays.toString(twoSum(new int[]{2, 7, 11, 15}, 9)));
                        }
                    }
                    """,
            "javascript", """
                    // Collaborative 1-on-1 Session Editor (JavaScript)
                    function twoSum(nums, target) {
                      const map = new Map();
                      for (let i = 0; i < nums.length; i++) {
                        const diff = target - nums[i];
                        if (map.has(diff)) return [map.get(diff), i];
                        map.set(nums[i], i);
                      }
                      return [];
                    }

                    console.log(twoSum([2, 7, 11, 15], 9));
                    """,
            "typescript", """
                    // Collaborative 1-on-1 Session Editor (TypeScript)
                    function twoSum(nums: number[], target: number): number[] {
                      const map = new Map<number, number>();
                      for (let i = 0; i < nums.length; i++) {
                        const diff = target - nums[i];
                        if (map.has(diff)) return [map.get(diff)!, i];
                        map.set(nums[i], i);
                      }
                      return [];
                    }
                    """,
            "python", """
                    # Collaborative 1-on-1 Session Editor (Python)
                    def two_sum(nums, target):
                        seen = {}
                        for i, num in enumerate(nums):
                            diff = target - num
                            if diff in seen:
                                return [seen[diff], i]
                            seen[num] = i
                        return []

                    print(two_sum([2, 7, 11, 15], 9))
                    """
    );

    @Transactional
    public SessionDto createSession(CreateSessionRequest request, UserDetailsImpl user) {
        String lang = (request.getLanguage() != null && !request.getLanguage().isBlank())
                ? request.getLanguage().toLowerCase()
                : "java";

        Session.SessionBuilder builder = Session.builder()
                .sessionCode(generateSessionCode())
                .title(request.getTitle().trim())
                .language(lang)
                .status(SessionStatus.WAITING);

        if (user.getRole() == Role.MENTOR) {
            builder.mentorId(user.getId()).mentorName(user.getName());
        } else {
            builder.studentId(user.getId()).studentName(user.getName());
        }

        Session saved = sessionRepository.save(builder.build());

        // Initialize starter code snapshot
        String initialCode = STARTER_CODE.getOrDefault(lang, STARTER_CODE.get("java"));
        CodeSnapshot snapshot = CodeSnapshot.builder()
                .sessionId(saved.getId())
                .language(lang)
                .code(initialCode)
                .updatedBy(user.getName())
                .updatedAt(Instant.now())
                .build();
        codeSnapshotRepository.save(snapshot);

        return toSessionDto(saved);
    }

    @Transactional
    public SessionDto joinSession(JoinSessionRequest request, UserDetailsImpl user) {
        Session session = null;
        if (request.getSessionId() != null && !request.getSessionId().isBlank()) {
            session = sessionRepository.findById(request.getSessionId().trim()).orElse(null);
        }
        if (session == null && request.getSessionCode() != null && !request.getSessionCode().isBlank()) {
            session = sessionRepository.findBySessionCode(request.getSessionCode().trim().toUpperCase()).orElse(null);
        }
        if (session == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Session not found. Check the invite code or link.");
        }
        if (session.getStatus() == SessionStatus.ENDED) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "This session has already ended.");
        }

        if (user.getRole() == Role.MENTOR) {
            if (session.getMentorId() == null) {
                session.setMentorId(user.getId());
                session.setMentorName(user.getName());
            }
        } else {
            if (session.getStudentId() == null) {
                session.setStudentId(user.getId());
                session.setStudentName(user.getName());
            }
        }

        // Transition to ACTIVE when joining
        if (session.getMentorId() != null && session.getStudentId() != null) {
            session.setStatus(SessionStatus.ACTIVE);
        } else if (session.getStatus() == SessionStatus.WAITING) {
            session.setStatus(SessionStatus.ACTIVE);
        }

        return toSessionDto(sessionRepository.save(session));
    }

    @Transactional
    public SessionDto endSession(String sessionId) {
        Session session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Session not found"));
        session.setStatus(SessionStatus.ENDED);
        session.setEndedAt(Instant.now());
        return toSessionDto(sessionRepository.save(session));
    }

    public List<SessionDto> listSessionsForUser(UserDetailsImpl user) {
        // Return all active/waiting/user sessions so both Mentor & Student can discover & join easily
        return sessionRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(SessionService::toSessionDto)
                .toList();
    }

    public SessionDetailResponse getSessionDetails(String sessionId) {
        Session session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Session not found"));

        CodeSnapshot snapshot = codeSnapshotRepository.findBySessionId(sessionId)
                .orElse(CodeSnapshot.builder()
                        .sessionId(sessionId)
                        .language(session.getLanguage())
                        .code(STARTER_CODE.getOrDefault(session.getLanguage(), STARTER_CODE.get("java")))
                        .updatedAt(Instant.now())
                        .build());

        List<ChatMessageDto> messages = messageRepository.findBySessionIdOrderByCreatedAtAsc(sessionId)
                .stream()
                .map(SessionService::toChatMessageDto)
                .toList();

        return SessionDetailResponse.builder()
                .session(toSessionDto(session))
                .codeSnapshot(CodeSyncDto.builder()
                        .sessionId(sessionId)
                        .code(snapshot.getCode())
                        .language(snapshot.getLanguage())
                        .updatedBy(snapshot.getUpdatedBy())
                        .timestamp(snapshot.getUpdatedAt().toEpochMilli())
                        .build())
                .messages(messages)
                .build();
    }

    @Transactional
    public CodeSyncDto saveAndBroadcastCode(String sessionId, CodeSyncDto payload) {
        String lang = (payload.getLanguage() != null && !payload.getLanguage().isBlank())
                ? payload.getLanguage()
                : "java";

        CodeSnapshot snapshot = codeSnapshotRepository.findBySessionId(sessionId)
                .orElse(CodeSnapshot.builder()
                        .sessionId(sessionId)
                        .language(lang)
                        .code("")
                        .build());

        snapshot.setCode(payload.getCode() != null ? payload.getCode() : "");
        snapshot.setLanguage(lang);
        snapshot.setUpdatedBy(payload.getUpdatedBy());
        snapshot.setUpdatedAt(Instant.now());
        codeSnapshotRepository.save(snapshot);

        // Keep session language in sync
        sessionRepository.findById(sessionId).ifPresent(s -> {
            if (!lang.equals(s.getLanguage())) {
                s.setLanguage(lang);
                sessionRepository.save(s);
            }
        });

        payload.setSessionId(sessionId);
        payload.setTimestamp(snapshot.getUpdatedAt().toEpochMilli());
        return payload;
    }

    @Transactional
    public ChatMessageDto saveAndBroadcastMessage(String sessionId, ChatMessageDto payload) {
        Message saved = messageRepository.save(Message.builder()
                .sessionId(sessionId)
                .senderId(payload.getSenderId() != null ? payload.getSenderId() : "anonymous")
                .senderName(payload.getSenderName() != null ? payload.getSenderName() : "Participant")
                .senderRole(payload.getSenderRole())
                .message(payload.getMessage())
                .createdAt(Instant.now())
                .build());

        return toChatMessageDto(saved);
    }

    private String generateSessionCode() {
        int num = 1000 + RANDOM.nextInt(9000);
        String code = "MC-" + num;
        while (sessionRepository.findBySessionCode(code).isPresent()) {
            code = "MC-" + (1000 + RANDOM.nextInt(9000));
        }
        return code;
    }

    public static SessionDto toSessionDto(Session s) {
        return SessionDto.builder()
                .id(s.getId())
                .sessionCode(s.getSessionCode())
                .title(s.getTitle())
                .mentorId(s.getMentorId())
                .mentorName(s.getMentorName())
                .studentId(s.getStudentId())
                .studentName(s.getStudentName())
                .status(s.getStatus())
                .language(s.getLanguage())
                .createdAt(s.getCreatedAt())
                .endedAt(s.getEndedAt())
                .build();
    }

    public static ChatMessageDto toChatMessageDto(Message m) {
        return ChatMessageDto.builder()
                .id(m.getId())
                .sessionId(m.getSessionId())
                .senderId(m.getSenderId())
                .senderName(m.getSenderName())
                .senderRole(m.getSenderRole())
                .message(m.getMessage())
                .createdAt(m.getCreatedAt())
                .build();
    }
}
