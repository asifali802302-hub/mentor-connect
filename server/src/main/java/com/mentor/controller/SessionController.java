package com.mentor.controller;

import com.mentor.dto.*;
import com.mentor.security.UserDetailsImpl;
import com.mentor.service.SessionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/sessions")
@RequiredArgsConstructor
@Tag(name = "Sessions", description = "1-on-1 Session lifecycle management (Create, Join, End, Inspect)")
public class SessionController {

    private final SessionService sessionService;
    private final SimpMessagingTemplate messagingTemplate;

    @PostMapping("/create")
    @Operation(summary = "Create a new private 1-on-1 mentorship session")
    public ResponseEntity<SessionDto> createSession(
            @Valid @RequestBody CreateSessionRequest request,
            @AuthenticationPrincipal UserDetailsImpl userDetails) {
        return ResponseEntity.ok(sessionService.createSession(request, userDetails));
    }

    @PostMapping("/join")
    @Operation(summary = "Join an existing session by invite code or session ID")
    public ResponseEntity<SessionDto> joinSession(
            @RequestBody JoinSessionRequest request,
            @AuthenticationPrincipal UserDetailsImpl userDetails) {
        SessionDto joined = sessionService.joinSession(request, userDetails);
        messagingTemplate.convertAndSend(
                "/topic/session/" + joined.getId() + "/presence",
                Map.of("type", "PARTICIPANT_JOINED", "userName", userDetails.getName(), "role", userDetails.getRole().name(), "session", joined)
        );
        return ResponseEntity.ok(joined);
    }

    @PostMapping("/end")
    @Operation(summary = "End an active mentoring session")
    public ResponseEntity<SessionDto> endSession(@Valid @RequestBody EndSessionRequest request) {
        SessionDto ended = sessionService.endSession(request.getSessionId());
        messagingTemplate.convertAndSend(
                "/topic/session/" + ended.getId() + "/presence",
                Map.of("type", "SESSION_ENDED", "sessionId", ended.getId())
        );
        return ResponseEntity.ok(ended);
    }

    @PostMapping("/{id}/end")
    @Operation(summary = "End an active mentoring session by path ID")
    public ResponseEntity<SessionDto> endSessionByPath(@PathVariable String id) {
        SessionDto ended = sessionService.endSession(id);
        messagingTemplate.convertAndSend(
                "/topic/session/" + ended.getId() + "/presence",
                Map.of("type", "SESSION_ENDED", "sessionId", ended.getId())
        );
        return ResponseEntity.ok(ended);
    }

    @GetMapping
    @Operation(summary = "List all mentoring sessions")
    public ResponseEntity<List<SessionDto>> listSessions(@AuthenticationPrincipal UserDetailsImpl userDetails) {
        return ResponseEntity.ok(sessionService.listSessionsForUser(userDetails));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get session metadata, latest shared code snapshot, and chat history")
    public ResponseEntity<SessionDetailResponse> getSessionDetails(@PathVariable String id) {
        return ResponseEntity.ok(sessionService.getSessionDetails(id));
    }
}
