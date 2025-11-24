package com.example.book.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;

@Entity
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@EntityListeners(AuditingEntityListener.class) // 생성 날짜 자동 기록을 위해 필요
public class Comment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id; // 댓글 고유 ID

    @Column(nullable = false)
    private String isbn; // 책 ISBN (어떤 책에 대한 댓글인지 구분)

    @Column(nullable = false, length = 1000)
    private String content; // 댓글 내용

    @Column(nullable = false)
    private String author; // 작성자 (Member의 username)

    @CreatedDate
    @Column(updatable = false)
    private LocalDateTime createdAt; // 작성일 (자동 생성)
}