package com.example.book.repository;

import com.example.book.entity.Book;
import org.springframework.data.jpa.repository.JpaRepository;

// JpaRepository<엔티티이름, ID타입>
public interface BookRepository extends JpaRepository<Book, Long> {
    
    // JpaRepository를 상속받는 것만으로도
    // findAll(), saveAll() 등의 기본 메서드를 모두 사용할 수 있습니다.
    
    // (참고) 나중에 책 제목으로 검색하는 기능을 만든다면
    // 다음과 같은 메서드를 추가할 수 있습니다:
    // List<Book> findByTitleContaining(String title);
}

