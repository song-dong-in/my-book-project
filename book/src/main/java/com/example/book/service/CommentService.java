package com.example.book.service;

import com.example.book.dto.CommentDto;
import com.example.book.entity.Comment;
import com.example.book.repository.CommentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CommentService {

    private final CommentRepository commentRepository;

    // 댓글 저장
    @Transactional
    public CommentDto createComment(CommentDto dto) {
        Comment comment = Comment.builder()
                .isbn(dto.getIsbn())
                .content(dto.getContent())
                .author(dto.getAuthor())
                .build();
        Comment savedComment = commentRepository.save(comment);
        return convertToDto(savedComment);
    }

    // 댓글 목록 조회
    @Transactional(readOnly = true)
    public List<CommentDto> getCommentsByIsbn(String isbn) {
        return commentRepository.findByIsbnOrderByCreatedAtDesc(isbn).stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    // 댓글 삭제
    @Transactional
    public void deleteComment(Long id, String username) {
        Comment comment = commentRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("존재하지 않는 댓글입니다."));
        if (!comment.getAuthor().equals(username)) {
            throw new IllegalArgumentException("작성자만 삭제할 수 있습니다.");
        }
        commentRepository.delete(comment);
    }

    private CommentDto convertToDto(Comment comment) {
        return CommentDto.builder()
                .id(comment.getId())
                .isbn(comment.getIsbn())
                .content(comment.getContent())
                .author(comment.getAuthor())
                .createdAt(comment.getCreatedAt())
                .build();
    }
}