
import React, { useState } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import Landing from './views/Landing';
import ProfileSetup from './views/ProfileSetup';
import Home from './views/Home';
import UniversityDetail from './views/UniversityDetail';
import Community from './views/Community';
import { ExamScores } from './types';

const App: React.FC = () => {
  const [scores, setScores] = useState<ExamScores>({
    total: 250,
    politics: 70,
    english: 60,
    specialty1: 110,
    specialty2: 10
  });

  const handleProfileComplete = (newScores: ExamScores) => {
    setScores(newScores);
  };

  return (
    <AuthProvider>
      <HashRouter>
        <div className="max-w-md mx-auto min-h-screen bg-background-dark shadow-2xl relative">
          <Routes>
            <Route path="/" element={<LandingWrapper />} />
            <Route
              path="/profile-setup"
              element={<ProfileSetupWrapper onComplete={handleProfileComplete} initialScores={scores} />}
            />
            <Route
              path="/home"
              element={<HomeWrapper scores={scores} />}
            />
            <Route path="/university/:id" element={<UniversityDetail />} />
            <Route path="/community/:id" element={<Community />} />
          </Routes>
        </div>
      </HashRouter>
    </AuthProvider>
  );
};

// Wrapper components to handle auth redirection logic
import { useAuth, AuthProvider } from './AuthContext';

const LandingWrapper = () => {
  const { session } = useAuth();
  return session ? <Navigate to="/home" /> : <Landing />;
};

const ProfileSetupWrapper = ({ onComplete, initialScores }: { onComplete: (scores: ExamScores) => void, initialScores: ExamScores }) => {
  const { session } = useAuth();
  // In a real app, we might check if user already has a profile in DB
  // For MVP, if not logged in, go to landing.
  if (!session) return <Navigate to="/" />;
  return <ProfileSetup initialScores={initialScores} onComplete={onComplete} />;
}

const HomeWrapper = ({ scores }: { scores: ExamScores }) => {
  const { session, signOut } = useAuth();
  if (!session) return <Navigate to="/" />;
  return <Home scores={scores} onLogout={signOut} />;
}

export default App;
