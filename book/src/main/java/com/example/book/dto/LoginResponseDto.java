package com.example.book.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor // 모든 필드를 받는 생성자 추가
public class LoginResponseDto {
    private String accessToken;
    private String tokenType;
}
