package com.example.book.config;

import com.example.book.service.CustomUserDetailsService;
import io.jsonwebtoken.*;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import io.jsonwebtoken.security.SecurityException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Component;

// [★수정★] java.security.Key 대신 javax.crypto.SecretKey import
import javax.crypto.SecretKey; 
import java.util.Date;

@Slf4j
@Component
public class JwtTokenProvider {

    private final SecretKey key; // [★수정★] Key -> SecretKey
    private final long validityInMilliseconds;
    private final CustomUserDetailsService userDetailsService; // UserDetails 조회를 위해 주입

    // 생성자 주입
    public JwtTokenProvider(@Value("${jwt.secret-key}") String secretKey,
                            @Value("${jwt.expiration-time-ms:3600000}") long validityInMilliseconds,
                            CustomUserDetailsService userDetailsService) {
        byte[] keyBytes = Decoders.BASE64.decode(secretKey);
        this.key = Keys.hmacShaKeyFor(keyBytes);
        this.validityInMilliseconds = validityInMilliseconds;
        this.userDetailsService = userDetailsService;
    }

    /**
     * 인증(Authentication) 정보를 받아 JWT 토큰 생성
     */
    public String createToken(Authentication authentication) {
        String username = authentication.getName();
        Date now = new Date();
        Date validity = new Date(now.getTime() + validityInMilliseconds);

        // [★수정★] 0.12.x 최신 문법 (알고리즘 자동 추론)
        return Jwts.builder()
                .setSubject(username)
                .setIssuedAt(now)
                .setExpiration(validity)
                .signWith(key) // signWith(key, SignatureAlgorithm.HS256) -> signWith(key)
                .compact();
    }

    /**
     * 토큰에서 인증 정보(Authentication) 추출
     */
    public Authentication getAuthentication(String token) {
        // [★수정★] 0.12.x 최신 문법
        Claims claims = Jwts.parser()
                .verifyWith(key) // 1. setSigningKey(key) -> verifyWith(key)
                .build()
                .parseSignedClaims(token) // 2. parseClaimsJws(token) -> parseSignedClaims(token)
                .getPayload(); // 3. getBody() -> getPayload()

        String username = claims.getSubject();
        UserDetails userDetails = userDetailsService.loadUserByUsername(username);

        return new UsernamePasswordAuthenticationToken(userDetails, "", userDetails.getAuthorities());
    }

    /**
     * 토큰 유효성 검증
     */
    public boolean validateToken(String token) {
        try {
            // [★수정★] 0.12.x 최신 문법
            Jwts.parser()
                    .verifyWith(key) // 1. setSigningKey(key) -> verifyWith(key)
                    .build()
                    .parseSignedClaims(token); // 2. parseClaimsJws(token) -> parseSignedClaims(token)
            return true;
        } catch (SecurityException | MalformedJwtException e) {
            log.info("잘못된 JWT 서명입니다.");
        } catch (ExpiredJwtException e) {
            log.info("만료된 JWT 토큰입니다.");
        } catch (UnsupportedJwtException e) {
            log.info("지원되지 않는 JWT 토큰입니다.");
        } catch (IllegalArgumentException e) {
            log.info("JWT 토큰이 잘못되었습니다.");
        }
        return false;
    }
}