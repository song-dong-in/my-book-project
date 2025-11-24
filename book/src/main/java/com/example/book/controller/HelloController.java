package com.example.book.controller; // BankApplication과 동일한 패키지

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController // 1. 이 클래스가 REST API를 처리하는 컨트롤러임을 선언
public class HelloController {

    // 2. 메서드에 어노테이션을 붙임
    @CrossOrigin(origins = "http://localhost:3000") // 리액트 앱의 요청을 허용
    @GetMapping("/api/hello") // http://localhost:8080/api/hello 요청을 처리
    public String hello() {
        // 3. "안녕하세요!" 라는 문자열을 리액트로 반환
        return "안녕하세요! 스프링에서 보낸 메시지입니다.";
    }
    
    // (필요하면 다른 API 메서드들을 여기에 추가)
}