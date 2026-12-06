package com.mentor.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.Map;

@RestController
public class HealthController {

    @GetMapping("/")
    public String home() {
        return "MentorConnect 1-on-1 Real-Time Collaboration Backend is running! Swagger UI: /swagger-ui.html";
    }

    @GetMapping("/health")
    public Map<String, Object> health() {
        return Map.of(
                "status", "UP",
                "service", "MentorConnect Real-Time Java Backend",
                "websocket", "STOMP + SockJS (/ws)",
                "timestamp", Instant.now().toString()
        );
    }
}
