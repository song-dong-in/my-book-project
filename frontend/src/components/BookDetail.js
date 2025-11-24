import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom'; // 1. Link 추가
import axios from 'axios';
import '../App.css'; 

// 2. App.js로부터 currentUser를 props로 받음
function BookDetail({ currentUser }) { 
    const { isbn: rawIsbn } = useParams(); 
    const isbn = rawIsbn ? rawIsbn.split(' ')[0] : null;

    const [book, setBook] = useState(null); 
    const [isLoading, setIsLoading] = useState(true); // 3. 초기 로딩 true
    const [error, setError] = useState(null);
    const [comments, setComments] = useState([]); // 댓글 목록 state
    const [newComment, setNewComment] = useState(''); // 댓글 입력창 state

    // 4. 컴포넌트 로드 시 상세정보 + 댓글목록 동시 호출
    useEffect(() => {
        if (!isbn) return; 

        const fetchBookAndComments = async () => {
            setIsLoading(true);
            setError(null);
            
            // Promise.all로 두 API를 병렬로 호출
            try {
                const [detailResponse, commentsResponse] = await Promise.all([
                    // 5. [API 1] 책 상세 정보 호출
                    axios.get(`http://localhost:8080/api/books/detail/${isbn}`),
                    // 6. [API 2] 댓글 목록 호출
                    axios.get(`http://localhost:8080/api/comments/${isbn}`) 
                ]);

                // 7. 책 상세 정보 파싱 및 저장 (기존 로직)
                let responseData;
                try {
                    responseData = JSON.parse(detailResponse.data);
                } catch (e) {
                    responseData = detailResponse.data;
                }
                if (responseData && responseData.items && responseData.items.length > 0) {
                    setBook(responseData.items[0]);
                } else {
                    setError('해당 ISBN의 책을 찾을 수 없습니다.');
                }

                // 8. 댓글 목록 저장
                setComments(commentsResponse.data);

            } catch (err) {
                console.error('데이터 로딩 오류:', err);
                if (err.config.url.includes('books/detail')) {
                    setError('책 상세 정보를 불러오는 데 실패했습니다.');
                } else {
                    setError('댓글을 불러오는 데 실패했습니다.');
                }
            } finally {
                setIsLoading(false);
            }
        };

        fetchBookAndComments();
    }, [isbn]); // isbn이 바뀔 때마다 다시 실행

    // 9. 댓글 작성 핸들러
    const handleCommentSubmit = async (e) => {
        e.preventDefault();
        if (!newComment.trim()) return;

        // 10. [인증] 로그인을 안했으면 댓글 작성 못하게 막기
        if (!currentUser) {
            alert('댓글을 작성하려면 로그인이 필요합니다.');
            return;
        }

        try {
            // 11. [API 3] 백엔드에 댓글 저장 요청
            // App.js에서 axios 전역 헤더에 토큰을 설정했으므로,
            // 이 요청은 자동으로 'Authorization' 헤더를 포함하여 전송됨.
            const response = await axios.post('http://localhost:8080/api/comments', {
                isbn: isbn,
                content: newComment
            });

            const savedComment = response.data;
            // 12. 상태 업데이트 (새 댓글을 맨 위에 추가)
            setComments(prevComments => [savedComment, ...prevComments]); 
            setNewComment(''); // 입력창 비우기

        } catch (err) {
            console.error('댓글 작성 실패:', err);
            if (err.response && (err.response.status === 401 || err.response.status === 403)) {
                 alert('댓글 작성 권한이 없습니다. 다시 로그인해 주세요.');
            } else {
                 alert('댓글 작성 중 오류가 발생했습니다.');
            }
        }
    };

    // 13. 댓글 삭제 핸들러
    const handleDeleteComment = async (commentId) => {
        if (!window.confirm('정말 삭제하시겠습니까?')) return;
        
        if (!currentUser) {
            alert('댓글을 삭제하려면 로그인이 필요합니다.');
            return;
        }

        try {
            // 14. [API 4] axios가 전역 헤더의 토큰을 포함하여 삭제 요청
            await axios.delete(`http://localhost:8080/api/comments/${commentId}`);
            
            // 15. 상태 업데이트 (목록에서 해당 댓글 제거)
            setComments(prevComments => prevComments.filter(comment => comment.id !== commentId));

        } catch (err) {
            console.error('댓글 삭제 실패:', err);
             if (err.response && (err.response.status === 401 || err.response.status === 403)) {
                 alert('댓글 삭제 권한이 없습니다.');
            } else if (err.response && err.response.status === 400) {
                 alert(err.response.data); // (예: "작성자만 삭제할 수 있습니다.")
            } else {
                 alert('댓글 삭제 중 오류가 발생했습니다.');
            }
        }
    };

    // 16. 로딩 및 에러 처리
    if (isLoading) return <div className="main-content"><p style={{textAlign: 'center', fontSize: '18px', color: '#555'}}>상세 정보를 불러오는 중입니다...</p></div>;
    if (error) return <div className="main-content"><p style={{ color: 'red', textAlign: 'center', fontSize: '18px' }}>{error}</p></div>;
    if (!book) return <div className="main-content"><p style={{textAlign: 'center', fontSize: '18px', color: '#555'}}>책 정보가 없습니다.</p></div>;

    // 17. 책 정보가 성공적으로 로드된 경우
    return (
        <div className="main-content" style={{ maxWidth: '1000px' }}>
            
            {/* 18. 상세 정보 표시 UI (App.css의 스타일 적용) */}
            <div className="book-detail-container">
                <div className="book-detail-cover-wrapper">
                    <img 
                        src={book.image || 'https://placehold.co/300x450/eee/333?text=No+Image'} 
                        alt={book.title} 
                        className="book-detail-cover"
                        onError={(e) => { e.target.onerror = null; e.target.src='https://placehold.co/300x450/eee/333?text=No+Image' }}
                    />
                </div>
                <div className="book-detail-info">
                    <h2 dangerouslySetInnerHTML={{ __html: book.title }} />
                    <div style={{ marginBottom: '20px' }}>
                        <p className="book-detail-meta"><strong>저자:</strong> <span dangerouslySetInnerHTML={{ __html: book.author }} /></p>
                        <p className="book-detail-meta"><strong>출판사:</strong> {book.publisher}</p>
                        <p className="book-detail-meta"><strong>출판일:</strong> {book.pubdate}</p>
                        <p className="book-detail-meta"><strong>정가:</strong> {book.price ? `${Number(book.price).toLocaleString()}원` : '정보없음'} {book.discount && ` (할인가: ${Number(book.discount).toLocaleString()}원)`}</p>
                    </div>
                    <hr style={{ border: 'none', borderTop: '1px solid #eee', margin: '20px 0' }} />
                    <h3>책 소개</h3>
                    <p className="book-detail-description" dangerouslySetInnerHTML={{ __html: book.description || '책 소개가 없습니다.' }} />
                </div>
            </div>

            {/* 19. 댓글 기능 UI (App.css의 스타일 적용) */}
            <div className="comment-section">
                <h3>댓글 ({comments.length})</h3>
                
                {/* [수정] 로그인한 경우에만 댓글 작성 폼 보여주기 */}
                {currentUser ? (
                    <form className="comment-form" onSubmit={handleCommentSubmit}>
                        <textarea 
                            className="form-input" 
                            rows="4" 
                            placeholder={`${currentUser.username}님, 이 책에 대한 생각을 나눠주세요...`} 
                            value={newComment}
                            onChange={(e) => setNewComment(e.target.value)}
                        ></textarea>
                        <div style={{ textAlign: 'right', marginTop: '10px' }}>
                            <button type="submit" className="form-button">
                                댓글 등록
                            </button>
                        </div>
                    </form>
                ) : (
                    <div className="comment-login-prompt">
                        <p>댓글을 작성하려면 <Link to="/login">로그인</Link>이 필요합니다.</p>
                    </div>
                )}
                
                {/* [수정] 댓글 목록 렌더링 */}
                <div className="comment-list">
                    {comments.length > 0 ? (
                        comments.map(comment => (
                            <div key={comment.id} className="comment-item">
                                <div className="comment-header">
                                    <div className="comment-meta">
                                        <strong>{comment.author}</strong>
                                        <span>{new Date(comment.createdAt).toLocaleString()}</span>
                                    </div>

                                    {/* [수정] 로그인했고, 내가 쓴 댓글일 때만 삭제 버튼 표시 */}
                                    {currentUser && currentUser.username === comment.author && (
                                        <button 
                                            onClick={() => handleDeleteComment(comment.id)} 
                                            className="comment-delete-button"
                                        >
                                            삭제
                                        </button>
                                    )}
                                </div>
                                <p className="comment-content">{comment.content}</p>
                            </div>
                        ))
                    ) : (
                        <div className="comment-empty">
                            <p>아직 작성된 댓글이 없습니다. 첫 번째 댓글의 주인공이 되어보세요!</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default BookDetail;