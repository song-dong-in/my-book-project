package com.example.book.controller;

import com.example.book.dto.CommentDto;
import com.example.book.service.CommentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/comments")
@RequiredArgsConstructor
public class CommentController {

    private final CommentService commentService;

    // 댓글 목록 조회 (GET /api/comments/{isbn})
    @GetMapping("/{isbn}")
    public ResponseEntity<List<CommentDto>> getComments(@PathVariable String isbn) {
        return ResponseEntity.ok(commentService.getCommentsByIsbn(isbn));
    }

    // 댓글 작성 (POST /api/comments)
    @PostMapping
    public ResponseEntity<CommentDto> createComment(@RequestBody CommentDto dto, Authentication authentication) {
        // 로그인한 사용자 아이디를 작성자로 설정
        dto.setAuthor(authentication.getName());
        return ResponseEntity.ok(commentService.createComment(dto));
    }

    // 댓글 삭제 (DELETE /api/comments/{id})
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteComment(@PathVariable Long id, Authentication authentication) {
        commentService.deleteComment(id, authentication.getName());
        return ResponseEntity.ok("댓글이 삭제되었습니다.");
    }
}
