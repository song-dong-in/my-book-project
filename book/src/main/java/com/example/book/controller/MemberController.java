package com.example.book.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.book.dto.LoginRequestDto;
import com.example.book.dto.LoginResponseDto;
import com.example.book.dto.RegisterRequestDto;
import com.example.book.service.MemberService;

@RestController
@RequestMapping("/api") // 이 컨트롤러의 모든 API는 /api로 시작
public class MemberController {

    // MemberService를 주입받음
    @Autowired
    private MemberService memberService;

    // POST /api/register 요청을 처리
    @PostMapping("/register")
    public ResponseEntity<String> registerUser(@RequestBody RegisterRequestDto registerRequest) {
        try {
            memberService.register(registerRequest);
            // 성공 시 200 OK와 메시지 반환
            return ResponseEntity.ok("회원가입 성공");
        } catch (Exception e) {
            // 실패 시 400 Bad Request와 에러 메시지 반환
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }


    // [추가] 로그인
    @PostMapping("/login")
    public ResponseEntity<?> loginUser(@RequestBody LoginRequestDto loginRequest) {
        try {
            LoginResponseDto responseDto = memberService.login(loginRequest);
            // 로그인 성공 시 JWT 토큰 응답
            return ResponseEntity.ok(responseDto);
        } catch (Exception e) {
            // (추후 인증 실패 예외 처리 필요)
            return ResponseEntity.status(401).body("로그인에 실패했습니다. (아이디 또는 비밀번호 확인)");
        }
    }
}
