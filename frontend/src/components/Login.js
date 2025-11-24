import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom'; // 1. 페이지 이동을 위한 hook
import axios from 'axios'; // 2. axios import
import '../App.css'; // 공통 CSS 사용

// 3. App.js로부터 onLoginSuccess 함수를 props로 받음
function Login({ onLoginSuccess }) {
  const [formData, setFormData] = useState({
    username: '',
    password: '',
  });
  const [errors, setErrors] = useState({});
  const navigate = useNavigate(); // 4. navigate 함수 초기화

  // handleChange 함수 (전체)
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    setErrors({}); // 입력 시작 시 에러 초기화
  };

  // 5. handleSubmit 함수를 실제 API 호출로 수정
  const handleSubmit = (event) => {
    event.preventDefault();
    setErrors({});

    // 6. axios.post로 백엔드 /api/login 호출
    axios.post('http://localhost:8080/api/login', formData)
      .then(response => {
        // 7. 로그인 성공 시
        console.log('로그인 성공:', response.data);
        const { accessToken, tokenType } = response.data;
        const username = formData.username; // (백엔드에서 username을 돌려받는 것이 더 좋습니다)

        // 8. (중요) App.js의 상태를 업데이트하도록 함수 호출
        onLoginSuccess({ username, accessToken, tokenType });

        // 9. (중요) 홈('/') 화면으로 이동
        navigate('/'); 

      })
      .catch(error => {
        // 10. 로그인 실패 시
        console.error('로그인 오류:', error);
        if (error.response && error.response.data) {
          setErrors({ form: error.response.data }); // (예: "아이디 또는 비밀번호 확인")
        } else {
          setErrors({ form: '로그인 중 알 수 없는 오류가 발생했습니다.' });
        }
      });
  };

  return (
    // 회원가입 폼과 동일한 CSS 클래스 재사용
    <div className="register-container">
      <h2>로그인</h2>
      <form className="register-form" onSubmit={handleSubmit}>
        
        {/* 아이디 Input (전체) */}
        <div className="form-group">
          <label htmlFor="username">아이디</label>
          <input
            type="text"
            id="username"
            name="username"
            className="form-input"
            value={formData.username}
            onChange={handleChange}
          />
        </div>

        {/* 비밀번호 Input (전체) */}
        <div className="form-group">
          <label htmlFor="password">비밀번호</label>
          <input
            type="password"
            id="password"
            name="password"
            className="form-input"
            value={formData.password}
            onChange={handleChange}
          />
        </div>

        {/* 에러 메시지 표시 */}
        {errors.form && <div className="error-message" style={{textAlign: 'center'}}>{errors.form}</div>}

        <button type="submit" className="form-button">
          로그인
        </button>
      </form>
    </div>
  );
}

export default Login;

