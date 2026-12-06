package com.mentor.config;

import com.mentor.model.*;
import com.mentor.repository.CodeSnapshotRepository;
import com.mentor.repository.MessageRepository;
import com.mentor.repository.SessionRepository;
import com.mentor.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.Instant;

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final SessionRepository sessionRepository;
    private final MessageRepository messageRepository;
    private final CodeSnapshotRepository codeSnapshotRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        if (userRepository.count() > 0) {
            return;
        }

        System.out.println(">>> Seeding MentorConnect Demo Data (Mentors, Students, Live Session)...");

        User mentor = userRepository.save(User.builder()
                .name("Alex Rivera")
                .email("mentor@mentorconnect.dev")
                .password(passwordEncoder.encode("password123"))
                .role(Role.MENTOR)
                .specialty("Senior Java & System Design")
                .build());

        User student = userRepository.save(User.builder()
                .name("Md Asif Ali")
                .email("student@mentorconnect.dev")
                .password(passwordEncoder.encode("password123"))
                .role(Role.STUDENT)
                .specialty("Java Full Stack Developer")
                .build());

        Session demoSession = sessionRepository.save(Session.builder()
                .sessionCode("JAVA-101")
                .title("Spring Boot & DSA Mock Interview")
                .mentorId(mentor.getId())
                .mentorName(mentor.getName())
                .studentId(student.getId())
                .studentName(student.getName())
                .status(SessionStatus.ACTIVE)
                .language("java")
                .build());

        codeSnapshotRepository.save(CodeSnapshot.builder()
                .sessionId(demoSession.getId())
                .language("java")
                .updatedBy(mentor.getName())
                .updatedAt(Instant.now())
                .code("""
                        import java.util.*;

                        /**
                         * Live 1-on-1 Session: Binary Search & Concurrency Review
                         * Edit together in real time over Spring WebSocket (STOMP)!
                         */
                        public class MentorSession {

                            public static int binarySearch(int[] nums, int target) {
                                int left = 0, right = nums.length - 1;
                                while (left <= right) {
                                    int mid = left + (right - left) / 2;
                                    if (nums[mid] == target) return mid;
                                    if (nums[mid] < target) left = mid + 1;
                                    else right = mid - 1;
                                }
                                return -1;
                            }

                            public static void main(String[] args) {
                                int[] arr = {2, 5, 8, 12, 16, 23, 38, 56};
                                System.out.println("Index of 23: " + binarySearch(arr, 23));
                            }
                        }
                        """)
                .build());

        messageRepository.save(Message.builder()
                .sessionId(demoSession.getId())
                .senderId(mentor.getId())
                .senderName(mentor.getName())
                .senderRole("MENTOR")
                .message("Welcome Asif! Ready for our Java & Spring Boot mentoring session? Check the shared editor on the left.")
                .createdAt(Instant.now().minusSeconds(120))
                .build());

        messageRepository.save(Message.builder()
                .sessionId(demoSession.getId())
                .senderId(student.getId())
                .senderName(student.getName())
                .senderRole("STUDENT")
                .message("Hi Alex! Yes, I can see the binarySearch code live. Should we discuss time complexity first?")
                .createdAt(Instant.now().minusSeconds(60))
                .build());

        System.out.println(">>> MentorConnect Demo Data Seeded Successfully!");
    }
}
