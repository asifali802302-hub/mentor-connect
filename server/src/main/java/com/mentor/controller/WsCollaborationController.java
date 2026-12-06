package com.mentor.controller;

import com.mentor.dto.ChatMessageDto;
import com.mentor.dto.CodeSyncDto;
import com.mentor.dto.SignalMessageDto;
import com.mentor.service.SessionService;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.stereotype.Controller;

@Controller
@RequiredArgsConstructor
public class WsCollaborationController {

    private final SessionService sessionService;

    @MessageMapping("/code/{sessionId}")
    @SendTo("/topic/session/{sessionId}/code")
    public CodeSyncDto syncCode(
            @DestinationVariable String sessionId,
            @Payload CodeSyncDto payload) {
        return sessionService.saveAndBroadcastCode(sessionId, payload);
    }

    @MessageMapping("/chat/{sessionId}")
    @SendTo("/topic/session/{sessionId}/chat")
    public ChatMessageDto sendChat(
            @DestinationVariable String sessionId,
            @Payload ChatMessageDto payload) {
        return sessionService.saveAndBroadcastMessage(sessionId, payload);
    }

    @MessageMapping("/signal/{sessionId}")
    @SendTo("/topic/session/{sessionId}/signal")
    public SignalMessageDto relayWebRtcSignal(
            @DestinationVariable String sessionId,
            @Payload SignalMessageDto signal) {
        signal.setSessionId(sessionId);
        return signal;
    }
}
