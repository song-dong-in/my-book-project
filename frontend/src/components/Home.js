import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../App.css'; 
import { Link } from 'react-router-dom'; 

function Home() {
    const [books, setBooks] = useState([]); 
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState(''); 
    const [isLoading, setIsLoading] = useState(false); 
    const [currentQuery, setCurrentQuery] = useState(''); 

    // [추가] 페이징을 위한 상태
    const [currentPage, setCurrentPage] = useState(1);
    const booksPerPage = 8; // 한 페이지당 보여줄 책의 개수

    // 랜덤 추천 검색어
    const randomKeywords = [
        '자바', '파이썬', '리액트', '스프링 부트', '알고리즘', 
        '인공지능', '데이터베이스', 'AWS', '웹 개발', '머신러닝'
    ];

    const fetchBooks = (query) => {
        if (!query) return;
        setError(null);
        setIsLoading(true);

        // [수정] 항상 100권을 받아오도록 요청 (페이징은 프론트에서 처리)
        axios.get(`http://localhost:8080/api/books/search?query=${query}`) 
            .then(response => {
                // (백엔드가 객체를 반환하므로 파싱 필요 없음)
                const responseData = response.data;
                if (responseData && responseData.items) {
                    setBooks(responseData.items); 
                    setCurrentQuery(query);
                    setCurrentPage(1); // 검색 시 첫 페이지로 초기화
                } else {
                    setBooks([]);
                }
            })
            .catch(error => {
                console.error('API 호출 중 오류 발생:', error);
                setError('책 목록을 불러오는 데 실패했습니다.');
            })
            .finally(() => {
                setIsLoading(false); 
            });
    };

    useEffect(() => {
        const randomIndex = Math.floor(Math.random() * randomKeywords.length);
        const initialQuery = randomKeywords[randomIndex];
        fetchBooks(initialQuery);
    }, []); 

    const handleSearchSubmit = (e) => {
        e.preventDefault(); 
        if (searchTerm.trim()) {
            fetchBooks(searchTerm);
        }
    };

    // [추가] 현재 페이지에 보여줄 책 계산
    const indexOfLastBook = currentPage * booksPerPage;
    const indexOfFirstBook = indexOfLastBook - booksPerPage;
    const currentBooks = books.slice(indexOfFirstBook, indexOfLastBook);

    // [추가] 페이지 변경 핸들러
    const paginate = (pageNumber) => setCurrentPage(pageNumber);

    return (
        <div className="home-page-container" style={{ minHeight: '100vh', background: '#f9f9f9' }}>
            
            {/* [1] 배경 배너 영역 (기존과 동일) */}
            <div className="banner-background" style={{ 
                position: 'relative', 
                width: '100%', 
                height: '500px', 
                overflow: 'hidden',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                background: '#2c3e50' 
            }}>
                <img 
                    src="/banner/banner.jpg" 
                    alt="배경 배너"
                    style={{ 
                        position: 'absolute',
                        top: 0, left: 0, width: '100%', height: '100%', 
                        objectFit: 'cover', opacity: 0.8
                    }} 
                    onError={(e) => { e.target.onerror = null; e.target.src='https://images.unsplash.com/photo-1481627834876-b7833e8f5570?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80' }}
                />
                <div style={{ textAlign: 'center', color: '#fff', textShadow: '0 2px 15px rgba(0,0,0,0.7)', marginBottom: '80px', zIndex: 1 }}>
                    <h1 style={{ fontSize: '4em', margin: '0', fontWeight: '800', letterSpacing: '-1px' }}>Welcome to MyBook</h1>
                    <p style={{ fontSize: '1.5em', marginTop: '15px', fontWeight: '500', opacity: 0.9 }}>당신이 찾는 모든 지식, 이곳에서 시작하세요.</p>
                </div>
            </div>

            {/* [2] 메인 콘텐츠 영역 */}
            <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 20px', marginTop: '40px', zIndex: 2, position: 'relative' }}>

                {/* 검색창 */}
                <section className="search-section" style={{ margin: '0 auto 40px', width: '95%', background: 'white', borderRadius: '15px', padding: '20px 30px', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }}>
                    <form className="search-bar" onSubmit={handleSearchSubmit} style={{ display: 'flex', width: '100%', alignItems: 'center', gap: '15px' }}> 
                        <select className="search-dropdown" style={{ padding: '12px 20px', borderRadius: '10px', border: '1px solid #eee', background: '#f8f9fa', fontSize: '16px', color: '#555', cursor: 'pointer', outline: 'none' }}>
                            <option value="all">전체</option>
                        </select>
                        <div style={{ flex: 1, position: 'relative' }}>
                             <input type="text" placeholder="검색어를 입력하세요" className="search-input" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} style={{ width: '100%', padding: '15px 20px', border: '1px solid #eee', borderRadius: '10px', background: '#f8f9fa', fontSize: '18px', outline: 'none', color: '#333', boxSizing: 'border-box' }} />
                        </div>
                        <button type="submit" className="search-button" disabled={isLoading} style={{ padding: '15px 40px', borderRadius: '10px', background: '#3498db', color: 'white', border: 'none', fontSize: '18px', fontWeight: 'bold', cursor: 'pointer', transition: 'background 0.2s', whiteSpace: 'nowrap' }} onMouseOver={(e) => { e.currentTarget.style.background = '#2980b9'; }} onMouseOut={(e) => { e.currentTarget.style.background = '#3498db'; }}>
                            {isLoading ? '...' : '검색'}
                        </button>
                    </form>
                </section>

                {/* 책 목록 */}
                <section className="book-section" style={{ background: 'white', borderRadius: '20px', padding: '40px', boxShadow: '0 5px 20px rgba(0,0,0,0.05)' }}>
                    <div className="book-tabs" style={{ marginBottom: '30px', borderBottom: '2px solid #eee', paddingBottom: '10px' }}>
                        <span style={{ fontSize: '24px', fontWeight: 'bold', color: '#333', borderBottom: '4px solid #3498db', paddingBottom: '13px' }}>
                            {searchTerm === '' && currentQuery ? `오늘의 추천 도서: "${currentQuery}"` : `"${currentQuery}" 검색 결과`}
                        </span>
                    </div>
                    
                    {error && <p style={{ color: 'red', textAlign: 'center' }}>{error}</p>}
                    {isLoading && <div style={{ textAlign: 'center', padding: '50px', color: '#666', fontSize: '18px' }}>책 목록을 불러오는 중입니다...</div>}

                    <div className="book-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '30px' }}>
                        {!isLoading && currentBooks.length > 0 ? (
                            // [중요] books 대신 currentBooks (현재 페이지의 10권)를 사용
                            currentBooks.map(book => (
                                <div key={book.isbn} className="book-card" style={{ background: 'white', borderRadius: '16px', boxShadow: '0 5px 15px rgba(0,0,0,0.05)', overflow: 'hidden', transition: 'all 0.3s ease', cursor: 'pointer', border: '1px solid #eee' }} onMouseOver={(e) => { e.currentTarget.style.transform = 'translateY(-5px)'; e.currentTarget.style.boxShadow = '0 15px 30px rgba(0,0,0,0.1)'; }} onMouseOut={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 5px 15px rgba(0,0,0,0.05)'; }}>
                                    <div style={{ height: '280px', overflow: 'hidden', background: '#f8f9fa', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
                                        <img src={book.image || 'https://placehold.co/150x220/eee/333?text=No+Image'} alt={book.title} style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain', boxShadow: '0 5px 15px rgba(0,0,0,0.05)' }} onError={(e) => { e.target.onerror = null; e.target.src='https://placehold.co/150x220/eee/333?text=No+Image' }} />
                                    </div>
                                    <div className="book-info" style={{ padding: '25px' }}>
                                        <h3 className="book-title" style={{ fontSize: '18px', margin: '0 0 10px 0', height: '54px', overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', lineHeight: '1.5', fontWeight: 'bold', color: '#333' }} dangerouslySetInnerHTML={{ __html: book.title }} />
                                        <p className="book-author" style={{ fontSize: '14px', color: '#777', margin: '0 0 20px 0' }} dangerouslySetInnerHTML={{ __html: book.author }} />
                                        <Link to={`/book/${book.isbn.split(' ')[0]}`} style={{ display: 'block', textAlign: 'center', padding: '12px', background: '#f8f9fa', color: '#333', textDecoration: 'none', borderRadius: '8px', fontWeight: '600', transition: 'background 0.2s, color 0.2s' }} onMouseOver={(e) => { e.currentTarget.style.background = '#3498db'; e.currentTarget.style.color = '#fff'; }} onMouseOut={(e) => { e.currentTarget.style.background = '#f8f9fa'; e.currentTarget.style.color = '#333'; }}>상세보기</Link>
                                    </div>
                                </div>
                            ))
                        ) : (
                            !isLoading && !error && <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '100px 0', color: '#999', fontSize: '20px' }}>검색된 책이 없습니다.</div>
                        )}
                    </div>

                    {/* [추가] 페이지네이션 UI */}
                    {!isLoading && books.length > booksPerPage && (
                        <div className="pagination" style={{ display: 'flex', justifyContent: 'center', marginTop: '40px', gap: '10px' }}>
                            {Array.from({ length: Math.ceil(books.length / booksPerPage) }, (_, i) => (
                                <button key={i + 1} onClick={() => paginate(i + 1)} style={{
                                    padding: '10px 15px',
                                    border: '1px solid #3498db',
                                    background: currentPage === i + 1 ? '#3498db' : 'white',
                                    color: currentPage === i + 1 ? 'white' : '#3498db',
                                    borderRadius: '5px',
                                    cursor: 'pointer',
                                    fontWeight: 'bold'
                                }}>
                                    {i + 1}
                                </button>
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </div>
    );
}

export default Home;