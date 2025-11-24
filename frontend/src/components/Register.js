import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom'; // 1. useNavigate import
import '../App.css'; 
import axios from 'axios'; 


function Register() {
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    passwordCheck: '',
    name: '',
  });

  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState('');
  const navigate = useNavigate(); // 2. useNavigate 사용 선언

  // 3. input 변경 시 state 업데이트
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }));
    }
    setSuccessMessage('');
  };

  // 4. 폼 유효성 검사
  const validateForm = () => {
    let newErrors = {};
    if (!formData.username) newErrors.username = '아이디를 입력해주세요.';
    if (!formData.password) newErrors.password = '비밀번호를 입력해주세요.';
    if (formData.password !== formData.passwordCheck) {
      newErrors.passwordCheck = '비밀번호가 일치하지 않습니다.';
    }
    if (!formData.name) newErrors.name = '이름을 입력해주세요.';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0; // 에러가 없으면 true
  };

  // 5. 폼 제출 처리
  const handleSubmit = (event) => {
    event.preventDefault(); 
    setSuccessMessage('');
    setErrors({}); 

    if (validateForm()) {
      
      const requestData = {
        username: formData.username,
        password: formData.password,
        name: formData.name
      };

      // 8. axios.post로 백엔드 API 호출
      axios.post('http://localhost:8080/api/register', requestData)
        .then(response => {
          // 9. 성공 시
          console.log('서버 응답:', response.data);
          
          // 10. [수정] 성공 메시지 변경
          setSuccessMessage('회원가입에 성공했습니다! 2초 후 로그인 페이지로 이동합니다.');
          
          // 11. [수정] 2초 후 /login 페이지로 자동 이동
          setTimeout(() => {
            navigate('/login');
          }, 2000); 
        })
        .catch(error => {
          // 10. 실패 시
          console.error('회원가입 오류 발생:', error);
          if (error.response && error.response.data) {
            setErrors({ form: error.response.data });
          } else {
            setErrors({ form: '회원가입 중 알 수 없는 오류가 발생했습니다.' });
          }
        });

    } else {
      console.log('유효성 검사 실패');
    }
  };


  return (
    <div className="register-container">
      <h2>회원가입</h2>
      <form className="register-form" onSubmit={handleSubmit}>
        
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
          {errors.username && <div className="error-message">{errors.username}</div>}
        </div>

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
          {errors.password && <div className="error-message">{errors.password}</div>}
        </div>

        <div className="form-group">
          <label htmlFor="passwordCheck">비밀번호 확인</label>
          <input
            type="password"
            id="passwordCheck"
            name="passwordCheck"
            className="form-input"
            value={formData.passwordCheck}
            onChange={handleChange}
          />
          {errors.passwordCheck && <div className="error-message">{errors.passwordCheck}</div>}
        </div>

        <div className="form-group">
          <label htmlFor="name">이름</label>
          <input
            type="text"
            id="name"
            name="name"
            className="form-input"
            value={formData.name}
            onChange={handleChange}
          />
          {errors.name && <div className="error-message">{errors.name}</div>}
        </div>

        {/* 성공 메시지 표시 */}
        {successMessage && <div className="success-message">{successMessage}</div>}

        {/* 폼 전체 에러 메시지 표시 */}
        {errors.form && <div className="error-message" style={{textAlign: 'center'}}>{errors.form}</div>}

        <button type="submit" className="form-button">
          가입하기
        </button>
      </form>
    </div>
  );
}

export default Register;

