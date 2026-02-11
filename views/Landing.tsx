import React, { useState } from 'react';
import { supabase } from '../supabaseClient';

interface LandingProps {
  onLogin?: () => void; // Kept for compatibility but not used directly
}

const Landing: React.FC<LandingProps> = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    // For MVP, using Magic Link for simplicity
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        // Redirect to the current page after login
        emailRedirectTo: window.location.origin,
      },
    });

    if (error) {
      setMessage(`Error: ${error.message}`);
    } else {
      setMessage('Magic link sent! Check your email.');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-8 bg-gradient-to-b from-primary-dark via-background-dark to-background-dark relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
        <div className="absolute top-[-10%] right-[-10%] w-[300px] h-[300px] bg-primary/20 rounded-full blur-[100px]" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[250px] h-[250px] bg-accent/20 rounded-full blur-[100px]" />
      </div>

      <div className="relative z-10 w-full max-w-md backdrop-blur-xl bg-white/5 p-8 rounded-3xl border border-white/10 shadow-2xl">
        <div className="text-center mb-10">
          <div className="w-20 h-20 bg-gradient-to-tr from-primary to-accent rounded-2xl mx-auto mb-6 flex items-center justify-center shadow-lg shadow-primary/25 animate-float">
            <span className="text-4xl">🎓</span>
          </div>
          <h1 className="text-4xl font-bold mb-3 bg-clip-text text-transparent bg-gradient-to-r from-primary-light to-white">
            考研调剂助手
          </h1>
          <p className="text-gray-400 text-lg">
            智能匹配 · 实时更新 · 助力上岸
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300 ml-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-4 bg-white/90 border border-white/10 rounded-xl focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all outline-none text-black placeholder-gray-500 font-medium"
              placeholder="Enter your email to login"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-gradient-to-r from-primary to-accent rounded-xl text-white font-bold text-lg shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all transform hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Sending Magic Link...' : 'Login / Sign Up'}
          </button>

          {message && (
            <p className="text-center text-sm text-primary-light mt-4 animate-pulse">
              {message}
            </p>
          )}
        </form>
      </div>

      <p className="mt-8 text-gray-500 text-sm relative z-10">
        © 2025 考研调剂助手. All rights reserved.
      </p>
    </div>
  );
};

export default Landing;
