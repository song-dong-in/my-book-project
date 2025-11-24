package com.example.book.service;

import com.example.book.config.JwtTokenProvider;
import com.example.book.dto.LoginRequestDto;
import com.example.book.dto.LoginResponseDto;
import com.example.book.dto.RegisterRequestDto;
import com.example.book.entity.Member;
import com.example.book.repository.MemberRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class MemberService {

    private final MemberRepository memberRepository;
    private final PasswordEncoder passwordEncoder;

    // [추가] 로그인 로직을 위한 주입
    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider jwtTokenProvider;

    /**
     * 회원가입
     */
    @Transactional
    public Long register(RegisterRequestDto requestDto) {
        // 아이디 중복 검사 (간단하게)
        if (memberRepository.findByUsername(requestDto.getUsername()).isPresent()) {
            throw new IllegalArgumentException("이미 존재하는 아이디입니다.");
        }

        // 비밀번호 암호화
        String encodedPassword = passwordEncoder.encode(requestDto.getPassword());

        Member member = Member.builder()
                .username(requestDto.getUsername())
                .password(encodedPassword)
                .name(requestDto.getName())
                // .roles(Collections.singletonList("ROLE_USER")) // (추후 역할(Role) 추가 시)
                .build();

        Member savedMember = memberRepository.save(member);
        return savedMember.getId();
    }

    /**
     * 로그인
     */
    @Transactional
    public LoginResponseDto login(LoginRequestDto requestDto) {
        // 1. Spring Security를 사용하여 아이디와 비밀번호 인증 시도
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        requestDto.getUsername(),
                        requestDto.getPassword()
                )
        );

        // 2. 인증 성공 시, SecurityContext에 인증 정보 저장
        SecurityContextHolder.getContext().setAuthentication(authentication);

        // 3. JwtTokenProvider를 사용하여 JWT 토큰 생성
        String accessToken = jwtTokenProvider.createToken(authentication);

        return new LoginResponseDto(accessToken, "Bearer");
    }
}
