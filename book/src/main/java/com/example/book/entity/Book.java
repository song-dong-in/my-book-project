package com.example.book.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Getter
@Setter
@NoArgsConstructor // JPA는 기본 생성자가 필요합니다.
@AllArgsConstructor // BookController의 initBooks()에서 사용할 생성자
public class Book {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id; // 도서 ID (고유번호)

    private String title;       // 제목
    private String author;      // 저자
    private String publisher;   // 출판사
    private Long publishYear;   // 출판년도
    private String isbn;        // ISBN
}
