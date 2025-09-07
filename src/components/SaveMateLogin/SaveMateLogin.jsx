import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiMail, FiLock, FiArrowRightCircle } from 'react-icons/fi';
import '../SaveMateLogin/SaveMateLogin.css';
import homeImage from "../images/home.png";

const SaveMateLogin = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const backendUrl = "http://localhost:5000"; // Change in production

  const handleTabChange = (tab) => {
    if (tab === 'signup') navigate('/signup');
    else setActiveTab(tab);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await fetch(`${backendUrl}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (res.ok) {
        alert("Login successful ✅");
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));

        if (data.user.accountType === "team") {
          navigate("/dashboard");
        } else if (data.user.accountType === "personal") {
          navigate("/personal-dashboard");
        } else {
          alert("Unknown user type ❌");
        }
      } else {
        alert(data.msg || "Login failed ❌");
      }
    } catch (err) {
      console.error("Login error:", err);
      alert("Server error");
    }
  };

  return (
    <div className="save-mate-container">
      <div className="background-elements"><div className="ellipse"></div></div>

      <div className="logo-container">
        <div className="logo"><span className="save">Save</span><span className="mate">Mate</span></div>
      </div>

      <div className="left-content">
        <img src={homeImage} alt="Savemate" className="left-image" />
        <p className="slogan-line1">Let your money work smarter</p>
        <p className="slogan-line2">we'll handle the rest</p>
        <p className="tagline">Simplify budget Amplify saving!</p>
      </div>

      <div className="right-content">
        <div className="toggle-container">
          <button className={`toggle-btn ${activeTab === 'signup' ? 'active' : ''}`} onClick={() => handleTabChange('signup')}>Sign up</button>
          <button className={`toggle-btn ${activeTab === 'signin' ? 'active' : ''}`} onClick={() => handleTabChange('signin')}>Sign in</button>
        </div>

        <div className="welcome-back">
          <p>Welcome back, <span className="brand-name">Save</span></p>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email address</label>
            <div className="input-with-icon">
              <FiMail className="input-icon" />
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="you@email.com" />
            </div>
          </div>

          <div className="form-group">
            <label>Password</label>
            <div className="input-with-icon">
              <FiLock className="input-icon" />
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="********" />
            </div>
          </div>

          <button type="submit" className="login-btn">
            Login <FiArrowRightCircle className="arrow-icon" />
          </button>

          <a href="#" className="forgot-password">Forgot Password?</a>
        </form>

        <div className="social-auth-section">
          <div className="divider">
            <span className="divider-line"></span>
            <span className="divider-text">or continue with</span>
            <span className="divider-line"></span>
          </div>

          {/* Styled Google Button */}
          <button className="google-btn" onClick={() => alert("Google login disabled in this version")}>
            <img 
              src="https://developers.google.com/identity/images/g-logo.png" 
              alt="Google logo" 
              className="google-logo" 
            />
            Continue with Google
          </button>
        </div>
      </div>

      <div className="footer">
        <a href="#">Terms and conditions</a> | 
        <a href="#"> FAQs</a> | 
        <a href="#"> Contact us</a>
      </div>
    </div>
  );
};

export default SaveMateLogin;
