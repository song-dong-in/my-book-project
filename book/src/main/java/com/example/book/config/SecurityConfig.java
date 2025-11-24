package com.example.book.config;

// [★수정★] CORS 관련 import문 4개
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import java.util.Arrays;

import com.example.book.config.JwtAuthenticationFilter;
import com.example.book.config.JwtTokenProvider;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod; // [★필수★]
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;


@Configuration
@EnableWebSecurity
public class SecurityConfig {

    private final JwtTokenProvider jwtTokenProvider;
    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    // [★수정★] @RequiredArgsConstructor 대신 수동 생성자 (VSCode '빨간 줄' 해결)
    public SecurityConfig(JwtTokenProvider jwtTokenProvider, JwtAuthenticationFilter jwtAuthenticationFilter) {
        this.jwtTokenProvider = jwtTokenProvider;
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
    }

    // 1. 비밀번호 암호화 Bean
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    // 2. 인증 관리자 Bean (로그인 시 사용)
    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration authenticationConfiguration) throws Exception {
        return authenticationConfiguration.getAuthenticationManager();
    }

    // 3. [★핵심★] 보안 필터 체인 (모든 보안 규칙)
    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
                // 3-1. [403 해결 1] CSRF 보호 비활성화
                .csrf(csrf -> csrf.disable()) 
                
                // 3-2. [403 해결 2] CORS 설정을 이 파일에서 통합 관리
                .cors(cors -> cors.configurationSource(corsConfigurationSource())) 
                
                // 3-3. 세션 비활성화 (JWT 사용)
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                
                // 3-4. [★권한 검사★] API 경로별 인증 설정
                .authorizeHttpRequests(authz -> authz
                        // 3-4-A. [403 해결 3] OPTIONS 메서드 요청 (CORS Preflight)은 무조건 허용
                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll() 
                        
                        // 3-4-B. 공개 API (로그인/회원가입/책목록/댓글읽기)는 무조건 허용
                        .requestMatchers("/", "/api/register", "/api/login", "/api/books/**").permitAll() 
                        .requestMatchers(HttpMethod.GET, "/api/comments/**").permitAll() 

                        // 3-4-C. [★권한 검사★] 댓글 '작성'은 'USER' 권한 필요
                        .requestMatchers(HttpMethod.POST, "/api/comments").hasRole("USER") 
                        // 3-4-D. [★권한 검사★] 댓글 '삭제'는 'USER' 권한 필요
                        .requestMatchers(HttpMethod.DELETE, "/api/comments/**").hasRole("USER") 
                        
                        // 3-4-E. 나머지 모든 요청은 '인증' (로그인) 필요
                        .anyRequest().authenticated() 
                )
                
                // 3-5. [★필터 등록★] JWT 토큰 검사 필터를 Spring Security 필터 체인에 추가
                .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class); 

        return http.build();
    }

    // 4. [403 해결 4] CORS 설정 Bean (WebConfig.java 대체)
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        
        configuration.setAllowedOrigins(Arrays.asList("http://localhost:3000")); // [중요] 리액트 서버 주소
        configuration.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE", "OPTIONS")); // 모든 메서드 허용
        configuration.setAllowedHeaders(Arrays.asList("*")); // 모든 헤더 허용
        configuration.setAllowCredentials(true); // 인증 정보(토큰 등) 허용
        
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration); // [중요] 모든 경로에 이 CORS 설정 적용
        return source;
    }
}