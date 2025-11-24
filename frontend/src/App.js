import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, NavLink, useNavigate } from 'react-router-dom';
import axios from 'axios'; // 1. axios import
import Home from './components/Home';
import Register from './components/Register';
import Login from './components/Login';
import BookDetail from './components/BookDetail'; 
import './App.css';

function AppContent() {
  // 2. localStorage에서 초기 상태를 가져오도록 시도
  const [currentUser, setCurrentUser] = useState(() => {
    const storedToken = localStorage.getItem('accessToken');
    const storedUser = localStorage.getItem('username');
    if (storedToken && storedUser) {
      // 3. 앱 로드 시 토큰이 있으면 axios 헤더 설정
      axios.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
      return { username: storedUser, accessToken: storedToken };
    }
    return null;
  });

  const navigate = useNavigate();

  const handleLoginSuccess = (userData) => {
    // 4. 로그인 성공 시 localStorage에 저장
    localStorage.setItem('accessToken', userData.accessToken);
    localStorage.setItem('username', userData.username);
    
    // 5. axios 전역 헤더에 인증 토큰 설정
    axios.defaults.headers.common['Authorization'] = `Bearer ${userData.accessToken}`;
    
    setCurrentUser(userData);
  };

  const handleLogout = () => {
    // 6. localStorage에서 토큰 제거
    localStorage.removeItem('accessToken');
    localStorage.removeItem('username');

    // 7. axios 전역 헤더에서 인증 토큰 제거
    delete axios.defaults.headers.common['Authorization'];

    setCurrentUser(null);
    navigate('/');
  };

  return (
    <>
      <nav className="navbar">
        {/* ... (기존 navbar 코드 동일) ... */}
        <div className="navbar-brand">
          <NavLink to="/" className="navbar-logo">
            MyBook
          </NavLink>
        </div>
        <div className="navbar-links">
          <NavLink 
            to="/" 
            className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}
          >
            홈
          </NavLink>
        </div>

        <div className="navbar-auth">
          {currentUser ? (
            <>
              <span className="welcome-message">환영합니다, {currentUser.username}님!</span>
              <button onClick={handleLogout} className="nav-link logout-button">로그아웃</button>
            </>
          ) : (
            <>
              <NavLink 
                to="/login" 
                className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}
              >
                로그인
              </NavLink>
              <NavLink 
                to="/register" 
                className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}
              >
                회원가입
              </NavLink>
            </>
          )}
        </div>
      </nav>

      <div className="main-content-wrapper">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/register" element={<Register />} />
          <Route 
            path="/login" 
            element={<Login onLoginSuccess={handleLoginSuccess} />} 
          />
          
          {/* 8. BookDetail에도 currentUser를 넘겨서 '삭제' 버튼 표시 여부 확인 */}
          <Route 
            path="/book/:isbn" 
            element={<BookDetail currentUser={currentUser} />} 
          />
        </Routes>
      </div>
    </>
  );
}

// App 컴포넌트는 BrowserRouter로 AppContent를 감싸는 역할 (기존과 동일)
function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;