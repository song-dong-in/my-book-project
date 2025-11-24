package com.example.book.controller;

import com.example.book.service.NaverBookService; // 1. NaverService 주석 해제
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor 
public class BookController {

    private final NaverBookService naverBookService; // 1. NaverService 주석 해제

    /**
     * [수정됨] 1권 문제 해결을 위해 '테스트용 JSON'을 강제로 반환합니다.
     */
    @GetMapping("/books/search")
    public ResponseEntity<String> searchBooks(@RequestParam String query) {
        
        // 2. '책 3권'을 포함하는 가짜 네이버 JSON 응답
        // (테스트용 JSON 코드 삭제)

        // 3. NaverService 대신 이 테스트용 JSON을 반환합니다.
        return ResponseEntity.ok(naverBookService.searchBooksByQuery(query)); // 4. 원래 코드로 복구
    }

    /**
     * [수정됨] 네이버 책 '상세 검색' - String(JSON) 반환
     */
    @GetMapping("/books/detail/{isbn}")
    public ResponseEntity<String> getBookDetail(@PathVariable String isbn) {
        // [수정!] NaverBookService가 반환한 String을 그대로 반환
        return ResponseEntity.ok(naverBookService.getBookDetailByIsbn(isbn)); // 1. NaverService 주석 해제 및 복구
        
        // 4. 상세보기는 임시로 첫 번째 책을 반환
        // (테스트용 JSON 코드 삭제)
    }
}