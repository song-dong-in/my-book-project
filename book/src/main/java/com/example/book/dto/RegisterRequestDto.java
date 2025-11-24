package com.example.book.dto;

// Lombok: Getter, Setter, 생성자 등을 자동으로 만들어줍니다.
// build.gradle에 lombok 의존성이 이미 있으므로 @Data 사용 가능
import lombok.Data;

@Data
public class RegisterRequestDto {
    private String username;
    private String password;
    private String name;
}
