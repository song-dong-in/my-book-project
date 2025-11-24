package com.example.book.config;

import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.filter.OncePerRequestFilter;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;

/**
 * [★핵심★] '보안 검색대' 필터
 * 모든 API 요청이 Controller에 도달하기 전에 이 필터를 먼저 거침
 * 헤더(Authorization)에 JWT 토큰이 있는지 검사함
 */
@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtTokenProvider jwtTokenProvider;

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {
        
        // 1. Request Header에서 "Authorization" 토큰 추출
        String token = resolveToken(request);

        // 2. 토큰 유효성 검사 (토큰이 있고, 유효하다면)
        if (token != null && jwtTokenProvider.validateToken(token)) {
            // 3. 토큰이 유효하면, 토큰에서 '인증 정보(Authentication)'를 가져옴
            Authentication authentication = jwtTokenProvider.getAuthentication(token);
            
            // 4. [★가장 중요★] SecurityContext에 인증 정보를 저장
            // 이 코드가 실행되는 순간, Spring Security는 이 사용자가 '인증'(로그인)되었다고 판단함
            SecurityContextHolder.getContext().setAuthentication(authentication);
        }
        
        // 5. 다음 필터로 요청을 전달
        filterChain.doFilter(request, response);
    }

    // Request Header에서 토큰 정보 추출 (Bearer 토큰)
    private String resolveToken(HttpServletRequest request) {
        String bearerToken = request.getHeader("Authorization");
        if (StringUtils.hasText(bearerToken) && bearerToken.startsWith("Bearer ")) {
            return bearerToken.substring(7); // "Bearer " (7글자) 뒤의 토큰 값만 반환
        }
        return null;
    }
}