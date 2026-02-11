
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ExamScores } from '../types';

interface ProfileSetupProps {
  initialScores: ExamScores;
  onComplete: (scores: ExamScores) => void;
}

const ProfileSetup: React.FC<ProfileSetupProps> = ({ initialScores, onComplete }) => {
  const navigate = useNavigate();
  const [degreeType, setDegreeType] = useState<'学硕' | '专硕'>('学硕');
  const [major, setMajor] = useState('');
  const [localScores, setLocalScores] = useState<ExamScores>(initialScores);
  const [error, setError] = useState<string | null>(null);

  const handleInputChange = (field: keyof Omit<ExamScores, 'total'>, value: string) => {
    const numValue = Math.max(0, parseInt(value) || 0);
    const updatedScores = { ...localScores, [field]: numValue };
    
    // Recalculate total based on the four sub-scores
    updatedScores.total = 
      updatedScores.politics + 
      updatedScores.english + 
      updatedScores.specialty1 + 
      updatedScores.specialty2;
    
    setLocalScores(updatedScores);
    if (updatedScores.total > 0 && major.trim() !== '') {
      setError(null);
    }
  };

  const handleSave = () => {
    if (!major.trim()) {
      setError('请填写报考专业');
      return;
    }
    if (localScores.total <= 0) {
      setError('请输入考试分数以计算总分');
      return;
    }
    
    onComplete(localScores);
    navigate('/home', { replace: true });
  };

  return (
    <div className="flex flex-col min-h-screen">
      <header className="sticky top-0 z-50 bg-background-dark/80 backdrop-blur-md border-b border-gray-800 p-4 flex items-center">
        <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-800 rounded-full active:bg-gray-800 transition-colors">
          <span className="material-symbols-outlined">arrow_back</span>
        </button>
        <h2 className="flex-1 text-center font-bold text-lg mr-8">完善考研档案</h2>
      </header>

      <main className="flex-1 p-6 space-y-8 pb-32">
        <section>
          <h1 className="text-2xl font-bold mb-2">完善您的考研档案</h1>
          <p className="text-gray-400 text-sm">准确填写成绩，系统将为您精准匹配调剂院校。</p>
          <p className="text-primary text-xs mt-2 font-medium">注：报考专业和初试总分为必选项</p>
        </section>

        <section className="space-y-6">
          <div className="flex items-center gap-2 mb-2">
            <span className="material-symbols-outlined text-primary">school</span>
            <h3 className="font-bold text-lg">报考信息</h3>
          </div>
          
          <div className="space-y-2">
            <label className="text-sm text-gray-400">报考专业 <span className="text-red-500">*</span></label>
            <div className={`relative rounded-xl transition-all border ${!major && error ? 'border-red-500/50 shadow-[0_0_10px_rgba(239,68,68,0.1)]' : 'border-gray-700'}`}>
              <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">search</span>
              <input 
                type="text" 
                value={major}
                onChange={(e) => {
                  setMajor(e.target.value);
                  if (e.target.value.trim() && localScores.total > 0) setError(null);
                }}
                placeholder="请输入专业代码或名称 (如: 081200)"
                className="w-full h-14 pl-12 bg-surface-dark border-none rounded-xl focus:ring-primary focus:border-primary text-white"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm text-gray-400">学位类型</label>
            <div className="flex bg-surface-dark p-1 rounded-xl border border-gray-700">
              <button 
                onClick={() => setDegreeType('学硕')}
                className={`flex-1 py-3 rounded-lg font-medium transition-all ${degreeType === '学硕' ? 'bg-primary text-white shadow-lg' : 'text-gray-400'}`}
              >
                学术学位 (学硕)
              </button>
              <button 
                onClick={() => setDegreeType('专硕')}
                className={`flex-1 py-3 rounded-lg font-medium transition-all ${degreeType === '专硕' ? 'bg-primary text-white shadow-lg' : 'text-gray-400'}`}
              >
                专业学位 (专硕)
              </button>
            </div>
          </div>
        </section>

        <hr className="border-gray-800" />

        <section className="space-y-6">
          <div className="flex items-center gap-2 mb-2">
            <span className="material-symbols-outlined text-primary">leaderboard</span>
            <h3 className="font-bold text-lg">初试成绩</h3>
          </div>

          <div className={`bg-surface-dark p-6 rounded-2xl border transition-all shadow-xl ${localScores.total <= 0 && error ? 'border-red-500/50' : 'border-primary/20'}`}>
            <label className="text-sm text-primary font-bold mb-2 block">初试总分 (自动计算) <span className="text-red-500">*</span></label>
            <div className="flex items-end gap-2 border-b-2 border-gray-700 pb-2">
              <input 
                type="number" 
                value={localScores.total}
                readOnly
                className="text-4xl font-bold bg-transparent border-none p-0 focus:ring-0 w-32 text-white cursor-default"
              />
              <span className="text-gray-500 font-medium mb-1">/ 500分</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-500 uppercase">外国语</label>
              <input 
                type="number" 
                value={localScores.english || ''}
                onChange={(e) => handleInputChange('english', e.target.value)}
                placeholder="0" 
                className="w-full h-12 bg-surface-dark border-gray-700 rounded-xl focus:ring-primary text-white" 
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-500 uppercase">政治理论</label>
              <input 
                type="number" 
                value={localScores.politics || ''}
                onChange={(e) => handleInputChange('politics', e.target.value)}
                placeholder="0" 
                className="w-full h-12 bg-surface-dark border-gray-700 rounded-xl focus:ring-primary text-white" 
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-500 uppercase">专业课一</label>
              <input 
                type="number" 
                value={localScores.specialty1 || ''}
                onChange={(e) => handleInputChange('specialty1', e.target.value)}
                placeholder="0" 
                className="w-full h-12 bg-surface-dark border-gray-700 rounded-xl focus:ring-primary text-white" 
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-500 uppercase">专业课二</label>
              <input 
                type="number" 
                value={localScores.specialty2 || ''}
                onChange={(e) => handleInputChange('specialty2', e.target.value)}
                placeholder="0" 
                className="w-full h-12 bg-surface-dark border-gray-700 rounded-xl focus:ring-primary text-white" 
              />
            </div>
          </div>
          
          <p className="text-center text-xs text-gray-500">填写上方四个科目分数，总分将自动实时同步</p>
        </section>

        {error && (
          <div className="p-3 bg-red-900/20 border border-red-900/50 rounded-lg animate-in fade-in slide-in-from-top-1">
            <p className="text-xs text-red-400 text-center font-medium">{error}</p>
          </div>
        )}
      </main>

      <footer className="fixed bottom-0 left-0 right-0 p-4 pb-8 bg-background-dark/90 backdrop-blur-md border-t border-gray-800 max-w-md mx-auto">
        <button 
          onClick={handleSave}
          disabled={!major.trim() || localScores.total <= 0}
          className={`w-full h-14 rounded-xl font-bold text-lg flex items-center justify-center gap-2 shadow-xl transition-all active:scale-95 ${(!major.trim() || localScores.total <= 0) ? 'bg-gray-700 text-gray-500 cursor-not-allowed' : 'bg-primary hover:bg-blue-600 text-white shadow-primary/20'}`}
        >
          保存并开启匹配
          <span className="material-symbols-outlined">arrow_forward</span>
        </button>
      </footer>
    </div>
  );
};

export default ProfileSetup;
