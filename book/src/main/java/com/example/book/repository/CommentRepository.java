package com.example.book.repository;

import com.example.book.entity.Comment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CommentRepository extends JpaRepository<Comment, Long> {
    
    // 특정 ISBN을 가진 책의 댓글들을 최신순으로 모두 찾기
    List<Comment> findByIsbnOrderByCreatedAtDesc(String isbn);
}