import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { DashboardPage } from './components/DashboardPage/DashboardPage';
import SaveMateLogin from './components/SaveMateLogin/SaveMateLogin';
import SignupPageTeam from './components/SignupPageTeam/SignupPageTeam';
import PersonalDashboardPage from './components/personalDashboardpage/PersonalDashboardPage';


function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<SaveMateLogin />} />
        <Route path="/signup" element={<SignupPageTeam />} />
         <Route path="/dashboard" element={<DashboardPage />} />
         <Route path="/personal-dashboard" element={<PersonalDashboardPage />} />
         
      </Routes>
    </Router>
  );
}

export default App;