package com.example.book.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.book.entity.Member;

import java.util.Optional;

// JpaRepository<[Entity 클래스], [Entity의 PK 타입]>
public interface MemberRepository extends JpaRepository<Member, Long> {
    
    // (선택) 아이디로 회원을 찾는 기능 (로그인 시 필요)
    Optional<Member> findByUsername(String username);
}
