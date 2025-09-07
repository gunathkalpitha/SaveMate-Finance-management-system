import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiArrowLeft, FiUser, FiMail, FiLock, FiUsers, FiArrowRightCircle, FiCheckCircle } from 'react-icons/fi';
import '../SignupPageTeam/SignupPageTeam.css';
import teamImage from "../images/signup.png";

const SignupPageTeam = () => {
  const navigate = useNavigate();
  const [accountType, setAccountType] = useState('personal');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    teamName: '',
    role: 'member'
  });

  const backendUrl = "http://localhost:5000";

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${backendUrl}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, accountType })
      });

      const data = await res.json();
      if (res.ok) {
        alert("Registered successfully!");
        localStorage.setItem("user", JSON.stringify(data.user));
        navigate('/');
      } else {
        alert(data.msg || "Signup failed");
      }
    } catch (err) {
      console.error(err);
      alert("Server error");
    }
  };

  return (
    <div className="signup-page-team">
      <div className="logo-container">
        <div className="logo">
          <span className="save">Save</span><span className="mate">Mate</span>
        </div>
      </div>

      <button className="back-button" onClick={() => navigate('/')}>
        <FiArrowLeft /> Back to Login
      </button>

      <div className="signup-content">
        <div className="signup-left">
          <img src={teamImage} alt="Team" className="hero-image" />
          <h2>Stronger together</h2>
          <p>We take care of the money, you focus on the goals</p>

          {accountType === 'team' ? (
            <ul key="team" className="features-list animate-list">
              <li><FiCheckCircle /> Manage All Transactions</li>
              <li><FiCheckCircle /> Team Messaging</li>
              <li><FiCheckCircle /> Real-Time Sync & Updates</li>
              <li><FiCheckCircle /> Easy Expense Splitting</li>
              <li><FiCheckCircle /> Graphical Spending Insights</li>
              <li><FiCheckCircle /> Smart Budget Recommendations</li>
            </ul>
          ) : (
            <ul key="personal" className="features-list animate-list">
              <li><FiCheckCircle /> Personal Budget Tracking</li>
              <li><FiCheckCircle /> Automated Reminders</li>
              <li><FiCheckCircle /> Custom Categories</li>
              <li><FiCheckCircle /> Weekly Spending Reports</li>
              <li><FiCheckCircle /> Goal Setting & Tracking</li>
              <li><FiCheckCircle /> Sync with Bank Accounts</li>
            </ul>
          )}
        </div>

        <div className="signup-right">
          <div className="account-type-toggle">
            <button className={`toggle-btn ${accountType === 'personal' ? 'active' : ''}`} onClick={() => setAccountType('personal')}>Personal</button>
            <button className={`toggle-btn ${accountType === 'team' ? 'active' : ''}`} onClick={() => setAccountType('team')}>Team</button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Full Name</label>
              <div className="input-with-icon">
                <FiUser className="input-icon" />
                <input type="textt" name="name" value={formData.name} onChange={handleInputChange} placeholder="Your full name" required />
              </div>
            </div>

            <div className="form-group">
              <label>Email Address</label>
              <div className="input-with-icon">
                <FiMail className="input-icon" />
                <input type="email" name="email" value={formData.email} onChange={handleInputChange} placeholder="your@email.com" required />
              </div>
            </div>

            <div className="form-group">
              <label>Password</label>
              <div className="input-with-icon">
                <FiLock className="input-icon" />
                <input type="password" name="password" value={formData.password} onChange={handleInputChange} placeholder="••••••••" required />
              </div>
            </div>

            {accountType === 'team' && (
              <>
                <div className="form-group">
                  <label>Community Name</label>
                  <div className="input-with-icon">
                    <FiUsers className="input-icon" />
                    <input type="textr" name="teamName" value={formData.teamName} onChange={handleInputChange} placeholder="ABC Company" />
                  </div>
                </div>

                <div className="form-group">
                  <label>Your Role</label>
                  <div className="role-toggle">
                    <button type="button" className={`role-btn ${formData.role === 'member' ? 'active' : ''}`} onClick={() => setFormData({ ...formData, role: 'member' })}>Member</button>
                    <button type="button" className={`role-btn ${formData.role === 'admin' ? 'active' : ''}`} onClick={() => setFormData({ ...formData, role: 'admin' })}>Admin</button>
                  </div>
                </div>
              </>
            )}

            <button type="submit" className="signup-btn">
              Register <FiArrowRightCircle className="arrow-icon" />
            </button>
          </form>

          <div className="social-auth-section">
            <div className="divider">
              <span className="divider-line"></span>
              <span className="divider-text">or continue with</span>
              <span className="divider-line"></span>
            </div>

            {/* Placeholder Google button */}
            <button className="google-btn" onClick={() => alert("Google signup disabled in this version")}>
              <img 
                src="https://developers.google.com/identity/images/g-logo.png" 
                alt="Google logo" 
                className="google-logo" 
              />
              Continue with Google
            </button>
          </div>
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

export default SignupPageTeam;
