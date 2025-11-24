package com.example.book.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.web.client.RestTemplateBuilder;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;

import java.net.URI;

@Service
public class NaverBookService {

    private final RestTemplate restTemplate;
    private final String naverClientId;
    private final String naverClientSecret;

    // (중요) 생성자 주입 방식
    public NaverBookService(RestTemplateBuilder builder,
                            @Value("${naver.api.clientId}") String naverClientId,
                            @Value("${naver.api.clientSecret}") String naverClientSecret) {
        this.restTemplate = builder.build();
        this.naverClientId = naverClientId;
        this.naverClientSecret = naverClientSecret;
    }

    /**
     * 네이버 책 검색 API (일반 검색)
     */
    public String searchBooksByQuery(String query) {
        
       
        // 1. 네이버 API URL (일반 검색: book.json)
        URI uri = UriComponentsBuilder
                .fromUriString("https://openapi.naver.com")
                .path("/v1/search/book.json") // (100권)
                .queryParam("query", query)
                .queryParam("display", 100        ) 
                .queryParam("start", 1) 
                .encode().build().toUri();

        HttpHeaders headers = new HttpHeaders();
        headers.set("X-Naver-Client-Id", naverClientId);
        headers.set("X-Naver-Client-Secret", naverClientSecret);
        HttpEntity<Void> requestEntity = new HttpEntity<>(headers);

        // [수정!] DTO가 아닌 String.class로 응답을 받음
        ResponseEntity<String> responseEntity = restTemplate.exchange(
                uri,
                HttpMethod.GET,
                requestEntity,
                String.class 
        );

      

        return responseEntity.getBody();
    }

    /**
     * 네이버 책 상세 검색 API (ISBN)
     */
    public String getBookDetailByIsbn(String isbn) {

    
        URI uri = UriComponentsBuilder
                .fromUriString("https://openapi.naver.com")
                .path("/v1/search/book_adv.json") // (1권)
                .queryParam("d_isbn", isbn) 
                .encode().build().toUri();

        HttpHeaders headers = new HttpHeaders();
        headers.set("X-Naver-Client-Id", naverClientId);
        headers.set("X-Naver-Client-Secret", naverClientSecret);
        HttpEntity<Void> requestEntity = new HttpEntity<>(headers);

        // [수정!] DTO가 아닌 String.class로 응답을 받음
        ResponseEntity<String> responseEntity = restTemplate.exchange(
                uri,
                HttpMethod.GET,
                requestEntity,
                String.class
        );
        
        return responseEntity.getBody();
    }
}