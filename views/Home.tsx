
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { University, ExamScores } from '../types';
import { supabase } from '../supabaseClient';
import { useAuth } from '../AuthContext';

const PROVINCES = [
  '不限', '北京', '上海', '天津', '重庆', '河北', '山西', '辽宁', '吉林', '黑龙江',
  '江苏', '浙江', '安徽', '福建', '江西', '山东', '河南', '湖北', '湖南', '广东',
  '海南', '四川', '贵州', '云南', '陕西', '甘肃', '青海', '内蒙古', '广西', '西藏',
  '宁夏', '新疆', '香港', '澳门', '台湾'
];

const LEVELS = ['不限', '985', '211', '双一流', '一本', '二本'];
const ATTENDANCE_TYPES = ['不限', '全日制', '非全日制'];

interface HomeProps {
  scores: ExamScores;
  onLogout: () => void;
}


const Home: React.FC<HomeProps> = ({ scores, onLogout }) => {
  const navigate = useNavigate();
  const [universities, setUniversities] = useState<University[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('首页');
  const [selectedProvince, setSelectedProvince] = useState('省份');
  const [selectedLevel, setSelectedLevel] = useState('院校层次');
  const [selectedAttendance, setSelectedAttendance] = useState('全日制/非全');

  const [showProvinceSelector, setShowProvinceSelector] = useState(false);
  const [showLevelSelector, setShowLevelSelector] = useState(false);
  const [showAttendanceSelector, setShowAttendanceSelector] = useState(false);

  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => {
    const saved = localStorage.getItem('favorite_universities');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('favorite_universities', JSON.stringify(favoriteIds));
  }, [favoriteIds]);

  useEffect(() => {
    const fetchUniversities = async () => {
      setLoading(true);

      const { data, error } = await supabase.rpc('get_recommendations', {
        filter_major_prefix: null,
        user_total_score: scores.total,
        user_english_score: scores.english,
        user_politics_score: scores.politics
      });

      if (error) {
        console.error('Error fetching data:', error);
      } else if (data) {
        const mappedData: University[] = data.map((item: any) => ({
          id: item.id || 'unknown',
          name: item.uni_name || '未知院校',
          location: item.location || '未知地点',
          area: 'A区',
          is985: item.level === '985',
          is211: item.level === '211' || item.level === '985',
          isDoubleFirst: item.tags?.includes('Double First Class'),
          matchingDegree: item.match_score,
          majorName: item.major_name,
          majorCode: item.major_code,
          degreeType: '学硕',
          researchDirections: ['大数据', '人工智能'],
          subjects: ['数一', '英一'],
          status: item.status as any,
          updateTime: new Date(item.updated_at).toLocaleDateString(),
          logoUrl: item.logo_url || '',
          isHot: item.match_score > 85
        }));
        setUniversities(mappedData);
      }
      setLoading(false);
    };

    fetchUniversities();
  }, []);

  const filteredUniversities = React.useMemo(() => {
    return universities.filter(univ => {
      // 1. Province Filter
      if (selectedProvince !== '省份' && !univ.location.includes(selectedProvince)) {
        return false;
      }
      // 2. Level Filter
      if (selectedLevel !== '院校层次') {
        if (selectedLevel === '985' && !univ.is985) return false;
        if (selectedLevel === '211' && !univ.is211) return false;
        if (selectedLevel === '双一流' && !univ.isDoubleFirst) return false;
        // ... add logic for other levels if stored in DB
      }
      // 3. Attendance Filter
      if (selectedAttendance !== '全日制/非全') {
        // Attendance not yet in the mapped data, but we can add it later
        // For now, default to true or add logic if needed
      }
      return true;
    });
  }, [universities, selectedProvince, selectedLevel, selectedAttendance]);

  const toggleFavorite = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setFavoriteIds(prev =>
      prev.includes(id) ? prev.filter(fid => fid !== id) : [...prev, id]
    );
  };

  const UniversityCard = ({ univ }: { univ: University; key?: string }) => {
    const isFavorite = favoriteIds.includes(univ.id);
    return (
      <div
        key={univ.id}
        onClick={() => navigate(`/university/${univ.id}`)}
        className="relative bg-surface-dark rounded-2xl overflow-hidden border border-gray-800 shadow-lg active:scale-[0.98] transition-all cursor-pointer"
      >
        <div className="p-4">
          <div className="flex justify-between items-start">
            <div className="flex gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 mb-1 flex-wrap pr-1">
                  <h3 className="font-bold text-base truncate">{univ.name}</h3>
                  <div className="flex gap-1">
                    {univ.is985 && <span className="text-[8px] bg-indigo-900/30 text-indigo-400 px-1.5 py-0.5 rounded border border-indigo-800 shrink-0">985</span>}
                    {univ.is211 && <span className="text-[8px] bg-blue-900/30 text-blue-400 px-1.5 py-0.5 rounded border border-blue-800 shrink-0">211</span>}
                    {univ.isDoubleFirst && <span className="text-[8px] bg-pink-900/30 text-pink-400 px-1.5 py-0.5 rounded border border-pink-800 shrink-0">双一流</span>}
                  </div>
                </div>
                <div className="flex items-center gap-3 text-[10px] text-gray-500">
                  <span className="flex items-center gap-0.5"><span className="material-symbols-outlined text-[14px]">location_on</span>{univ.location}</span>
                  <span>· {univ.area}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center shrink-0">
              <button
                onClick={(e) => toggleFavorite(univ.id, e)}
                className="p-2 mr-1 rounded-full hover:bg-white/5 transition-colors"
              >
                <span className={`material-symbols-outlined text-xl ${isFavorite ? 'text-red-500 fill-1' : 'text-gray-500'}`}>
                  favorite
                </span>
              </button>
              <div className="text-right">
                <p className="text-primary text-xl font-bold leading-none">{univ.matchingDegree}%</p>
                <p className="text-[10px] text-gray-500 mt-1">匹配度</p>
              </div>
            </div>
          </div>

          <div className="mt-4 bg-background-dark/50 rounded-xl p-3 border border-gray-800/50">
            <div className="flex justify-between items-center mb-2">
              <h4 className="font-bold text-sm text-gray-200">{univ.majorName} ({univ.majorCode})</h4>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-900/20 text-blue-400">{univ.degreeType}</span>
            </div>
            <p className="text-[10px] text-gray-400 mb-2 leading-relaxed">研究方向: {univ.researchDirections.join('、')}</p>
            <div className="flex gap-2">
              {univ.subjects.map(s => <span key={s} className="bg-gray-800 text-gray-500 px-2 py-0.5 rounded text-[10px]">{s}</span>)}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderHome = () => (
    <>
      <header className="p-4 flex items-center justify-between sticky top-0 bg-background-dark/80 backdrop-blur-md z-50">
        <div className="flex items-center gap-2">
          <div className="p-1 bg-primary rounded-lg">
            <span className="material-symbols-outlined text-white text-xl">school</span>
          </div>
          <h1 className="text-xl font-bold tracking-tight">智能匹配</h1>
        </div>
      </header>

      <section className="px-4 py-2">
        <div
          onClick={() => navigate('/profile-setup')}
          className="bg-surface-dark rounded-3xl p-6 border border-gray-800 shadow-xl active:scale-[0.99] transition-all cursor-pointer"
        >
          <div className="flex justify-between items-start mb-6">
            <div>
              <p className="text-gray-500 text-sm mb-1">当前考研成绩</p>
              <div className="flex items-center gap-3">
                <span className="text-4xl font-bold tracking-tighter">{scores.total}</span>
                <span className="bg-green-900/30 text-green-400 px-2 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1 border border-green-800">
                  <span className="material-symbols-outlined text-[14px]">check_circle</span>
                  已过A区线
                </span>
              </div>
            </div>
            <button className="flex items-center gap-1 text-primary text-sm font-bold">
              修改
              <span className="material-symbols-outlined text-sm">edit</span>
            </button>
          </div>

          <div className="grid grid-cols-4 gap-3">
            {[
              { label: '英语', val: scores.english },
              { label: '政治', val: scores.politics },
              { label: '专业一', val: scores.specialty1 },
              { label: '专业二', val: scores.specialty2 }
            ].map(s => (
              <div key={s.label} className="bg-background-dark/50 rounded-2xl p-3 text-center border border-gray-800">
                <p className="text-xl font-bold">{s.val}</p>
                <p className="text-[10px] text-gray-500">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 py-4 flex gap-3 overflow-x-auto no-scrollbar">
        <button
          onClick={() => setShowProvinceSelector(true)}
          className={`flex items-center gap-1 px-4 py-2 rounded-xl text-xs border transition-all whitespace-nowrap ${selectedProvince !== '省份' ? 'bg-primary/10 border-primary text-primary font-bold' : 'bg-surface-dark border-gray-800 text-gray-300'}`}
        >
          {selectedProvince}
          <span className="material-symbols-outlined text-sm">expand_more</span>
        </button>
        <button
          onClick={() => setShowLevelSelector(true)}
          className={`flex items-center gap-1 px-4 py-2 rounded-xl text-xs border transition-all whitespace-nowrap ${selectedLevel !== '院校层次' ? 'bg-primary/10 border-primary text-primary font-bold' : 'bg-surface-dark border-gray-800 text-gray-300'}`}
        >
          {selectedLevel}
          <span className="material-symbols-outlined text-sm">expand_more</span>
        </button>
        <button
          onClick={() => setShowAttendanceSelector(true)}
          className={`flex items-center gap-1 px-4 py-2 rounded-xl text-xs border transition-all whitespace-nowrap ${selectedAttendance !== '全日制/非全' ? 'bg-primary/10 border-primary text-primary font-bold' : 'bg-surface-dark border-gray-800 text-gray-300'}`}
        >
          {selectedAttendance}
          <span className="material-symbols-outlined text-sm">expand_more</span>
        </button>
      </section>

      <section className="px-4 py-2 flex justify-between items-center">
        <p className="text-gray-400 text-xs">为您匹配到 {filteredUniversities.length} 所院校</p>
        <button className="flex items-center gap-1 text-gray-400 text-xs">
          按匹配度排序
          <span className="material-symbols-outlined text-sm">sort</span>
        </button>
      </section>

      <section className="px-4 py-2 space-y-4">
        {loading ? (
          <div className="text-center text-gray-400 py-10">
            正在匹配最佳院校...
          </div>
        ) : (
          filteredUniversities.map((univ) => (
            <UniversityCard key={univ.id + univ.majorCode} univ={univ} />
          ))
        )}
      </section>

      {showProvinceSelector && (
        <div className="fixed inset-0 z-[60] flex items-end justify-center">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowProvinceSelector(false)}></div>
          <div className="relative w-full max-w-md bg-surface-dark rounded-t-[32px] p-6 animate-in slide-in-from-bottom duration-300">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold">选择省份</h3>
              <button onClick={() => setShowProvinceSelector(false)} className="w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center text-gray-400">
                <span className="material-symbols-outlined text-lg">close</span>
              </button>
            </div>
            <div className="grid grid-cols-4 gap-3 max-h-[60vh] overflow-y-auto no-scrollbar pb-10">
              {PROVINCES.map((prov) => (
                <button
                  key={prov}
                  onClick={() => { setSelectedProvince(prov === '不限' ? '省份' : prov); setShowProvinceSelector(false); }}
                  className={`py-3 rounded-xl text-sm border ${(selectedProvince === prov || (selectedProvince === '省份' && prov === '不限')) ? 'bg-primary/20 border-primary text-primary font-bold' : 'bg-background-dark/50 border-gray-800 text-gray-400'}`}
                >
                  {prov}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {showLevelSelector && (
        <div className="fixed inset-0 z-[60] flex items-end justify-center">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowLevelSelector(false)}></div>
          <div className="relative w-full max-w-md bg-surface-dark rounded-t-[32px] p-6 animate-in slide-in-from-bottom duration-300">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold">选择院校层次</h3>
              <button onClick={() => setShowLevelSelector(false)} className="w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center text-gray-400">
                <span className="material-symbols-outlined text-lg">close</span>
              </button>
            </div>
            <div className="grid grid-cols-3 gap-3 pb-10">
              {LEVELS.map((level) => (
                <button
                  key={level}
                  onClick={() => { setSelectedLevel(level === '不限' ? '院校层次' : level); setShowLevelSelector(false); }}
                  className={`py-3 rounded-xl text-sm border ${(selectedLevel === level || (selectedLevel === '院校层次' && level === '不限')) ? 'bg-primary/20 border-primary text-primary font-bold' : 'bg-background-dark/50 border-gray-800 text-gray-400'}`}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {showAttendanceSelector && (
        <div className="fixed inset-0 z-[60] flex items-end justify-center">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowAttendanceSelector(false)}></div>
          <div className="relative w-full max-w-md bg-surface-dark rounded-t-[32px] p-6 animate-in slide-in-from-bottom duration-300">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold">学习形式</h3>
              <button onClick={() => setShowAttendanceSelector(false)} className="w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center text-gray-400">
                <span className="material-symbols-outlined text-lg">close</span>
              </button>
            </div>
            <div className="grid grid-cols-3 gap-3 pb-10">
              {ATTENDANCE_TYPES.map((type) => (
                <button
                  key={type}
                  onClick={() => { setSelectedAttendance(type === '不限' ? '全日制/非全' : type); setShowAttendanceSelector(false); }}
                  className={`py-3 rounded-xl text-sm border ${(selectedAttendance === type || (selectedAttendance === '全日制/非全' && type === '不限')) ? 'bg-primary/20 border-primary text-primary font-bold' : 'bg-background-dark/50 border-gray-800 text-gray-400'}`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );

  const renderFavorites = () => {
    const favoriteUnivs = universities.filter(u => favoriteIds.includes(u.id));
    return (
      <div className="animate-in fade-in duration-500 min-h-screen">
        <header className="p-4 border-b border-gray-800/50 sticky top-0 bg-background-dark/80 backdrop-blur-md z-50">
          <h1 className="text-xl font-bold">我的收藏</h1>
          <p className="text-xs text-gray-500 mt-1">已收藏 {favoriteUnivs.length} 所院校</p>
        </header>

        {favoriteUnivs.length > 0 ? (
          <section className="p-4 space-y-4">
            {favoriteUnivs.map(univ => (
              <UniversityCard key={univ.id} univ={univ} />
            ))}
          </section>
        ) : (
          <div className="flex flex-col items-center justify-center py-32 px-10 text-center">
            <div className="w-20 h-20 bg-gray-800/50 rounded-full flex items-center justify-center mb-6">
              <span className="material-symbols-outlined text-4xl text-gray-600">favorite</span>
            </div>
            <h3 className="text-lg font-bold mb-2">暂无收藏</h3>
            <p className="text-sm text-gray-500">在首页点击心形图标即可收藏感兴趣的院校调剂信息</p>
            <button
              onClick={() => setActiveTab('首页')}
              className="mt-8 px-8 py-3 bg-primary rounded-xl font-bold text-sm shadow-lg shadow-primary/20 active:scale-95 transition-all"
            >
              去首页看看
            </button>
          </div>
        )}
      </div>
    );
  };

  const renderMessages = () => {
    const messages = [
      { id: 1, author: '研友2024', avatar: 'https://picsum.photos/id/65/100/100', title: '回复了你的评论', content: '我也觉得今年的分数线会涨，压力好大...', time: '12分钟前', unread: true, targetUrl: '/community/湖南大学' },
      { id: 2, author: '研友892', avatar: 'https://picsum.photos/id/64/100/100', title: '赞了你的评论', content: '刚给招生办打电话了，老师态度很好...', time: '1小时前', unread: true, targetUrl: '/community/西北工业大学' },
      { id: 3, author: '厦门大学招生办', avatar: 'https://picsum.photos/id/88/100/100', title: '发布了新动态', content: '2024年硕士研究生预调剂系统正式开放...', time: '3小时前', unread: false, targetUrl: '/university/厦门大学' },
      { id: 4, author: '系统通知', avatar: 'https://picsum.photos/id/24/100/100', title: '账号登录提醒', content: '您的账号在新的设备上登录，如非本人操作请及时修改密码。', time: '昨天', unread: false, targetUrl: null },
    ];

    return (
      <div className="animate-in fade-in duration-500 min-h-screen">
        <header className="p-4 border-b border-gray-800/50 sticky top-0 bg-background-dark/80 backdrop-blur-md z-50">
          <h1 className="text-xl font-bold">消息</h1>
        </header>

        <section className="p-4 space-y-1">
          {messages.map(msg => (
            <div
              key={msg.id}
              onClick={() => msg.targetUrl && navigate(msg.targetUrl)}
              className="group relative flex gap-4 p-4 rounded-2xl hover:bg-surface-dark/50 active:scale-[0.98] transition-all cursor-pointer"
            >
              <img src={msg.avatar} alt={msg.author} className="w-12 h-12 rounded-full border border-gray-800 shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start">
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-sm truncate pr-2">
                      {msg.author}
                      <span className="font-normal text-gray-500 ml-2">{msg.title}</span>
                    </h4>
                    <p className="text-xs text-gray-400 mt-1 line-clamp-1">{msg.content}</p>
                  </div>
                  <div className="flex flex-col items-end shrink-0 ml-2">
                    <span className="text-[10px] text-gray-600 mb-1">{msg.time}</span>
                    {msg.unread && (
                      <span className="w-2 h-2 bg-red-500 rounded-full shadow-lg shadow-red-900/40"></span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </section>

        <div className="p-10 text-center text-[10px] text-gray-600">
          没有更多消息了
        </div>
      </div>
    );
  };

  const [profile, setProfile] = useState<{ nickname: string, avatar_url: string } | null>(null);
  const { session } = useAuth();

  useEffect(() => {
    const fetchProfile = async () => {
      if (!session?.user?.id) return;
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', session.user.id)
        .single();
      if (data) setProfile(data);
    };
    fetchProfile();
  }, [session?.user?.id]);

  const renderMine = () => (
    <div className="flex flex-col p-6 space-y-8 animate-in fade-in slide-in-from-bottom-4">
      <div className="flex items-center gap-4 py-4">
        <img
          src={profile?.avatar_url || "https://picsum.photos/id/1025/200/200"}
          alt="Avatar"
          className="w-20 h-20 rounded-full border-4 border-surface-dark shadow-xl object-cover"
        />
        <div>
          <h2 className="text-2xl font-bold">{profile?.nickname || '考研战士'}</h2>
          <p className="text-gray-500 text-sm">账号ID: {session?.user?.id.substring(0, 8)}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-surface-dark p-4 rounded-2xl border border-gray-800">
          <p className="text-lg font-bold">0</p>
          <p className="text-[10px] text-gray-500">我的发布</p>
        </div>
        <div className="bg-surface-dark p-4 rounded-2xl border border-gray-800">
          <p className="text-lg font-bold">0</p>
          <p className="text-[10px] text-gray-500">获赞总数</p>
        </div>
      </div>

      <div className="bg-surface-dark rounded-3xl overflow-hidden border border-gray-800">
        {[
          { icon: 'description', label: '我的发布记录' },
          { icon: 'thumb_up', label: '我点赞过的' },
          { icon: 'settings', label: '通用设置' },
          { icon: 'help', label: '帮助与反馈' }
        ].map((item, idx, arr) => (
          <button key={item.label} className={`w-full flex items-center justify-between p-5 hover:bg-gray-800 transition-colors ${idx !== arr.length - 1 ? 'border-b border-gray-800' : ''}`}>
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-gray-400">{item.icon}</span>
              <span className="font-medium">{item.label}</span>
            </div>
            <span className="material-symbols-outlined text-gray-600 text-sm">arrow_forward_ios</span>
          </button>
        ))}
      </div>
      <button onClick={onLogout} className="w-full h-14 bg-red-900/20 text-red-500 border border-red-900/50 rounded-2xl font-bold flex items-center justify-center gap-2 active:scale-95 transition-all">
        <span className="material-symbols-outlined">logout</span>
        退出登录
      </button>
    </div>
  );

  return (
    <div className="flex flex-col min-h-screen pb-24">
      {activeTab === '首页' ? renderHome() :
        activeTab === '收藏' ? renderFavorites() :
          activeTab === '消息' ? renderMessages() :
            activeTab === '我的' ? renderMine() :
              <div className="p-20 text-center text-gray-500">功能建设中...</div>}

      <nav className="fixed bottom-0 left-0 right-0 bg-background-dark/95 backdrop-blur-md border-t border-gray-800 p-2 flex justify-around items-center max-w-md mx-auto z-40">
        {[{ label: '首页', icon: 'home' }, { label: '收藏', icon: 'favorite' }, { label: '消息', icon: 'forum', badge: true }, { label: '我的', icon: 'person' }].map((tab) => (
          <button key={tab.label} onClick={() => setActiveTab(tab.label)} className={`flex flex-col items-center p-2 rounded-xl transition-colors ${activeTab === tab.label ? 'text-primary' : 'text-gray-500'}`}>
            <div className="relative">
              <span className={`material-symbols-outlined text-2xl ${activeTab === tab.label ? 'fill-1' : ''}`}>{tab.icon}</span>
              {tab.badge && tab.label === '消息' && <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-[9px] text-white flex items-center justify-center rounded-full border-2 border-background-dark font-bold animate-bounce">2</span>}
            </div>
            <span className="text-[10px] mt-0.5">{tab.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
};

export default Home;
