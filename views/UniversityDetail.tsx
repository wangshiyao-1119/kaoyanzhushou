import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';

const UniversityDetail: React.FC = () => {
  const { id } = useParams(); // adjustment_info.id
  const navigate = useNavigate();

  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [data, setData] = React.useState<any>(null);
  const [commentCount, setCommentCount] = React.useState(0);

  const fetchData = async () => {
    setLoading(true);
    try {
      // 1. Fetch adjustment detail with university info
      const { data: adj, error: adjError } = await supabase
        .from('adjustment_info')
        .select(`
          *,
          universities:uni_id(*)
        `)
        .eq('id', id)
        .single();

      if (adjError) throw adjError;
      setData(adj);

      // 2. Fetch comment count for this university
      if (adj.uni_id) {
        const { count } = await supabase
          .from('community_posts')
          .select('*', { count: 'exact', head: true })
          .eq('uni_id', adj.uni_id)
          .is('parent_id', null);
        setCommentCount(count || 0);
      }
    } catch (err: any) {
      console.error('Error fetching details:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    fetchData();
  }, [id]);

  const handleBackToHome = () => {
    navigate('/home');
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-gray-500">正在加载真实考研数据...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-8 text-center">
        <span className="material-symbols-outlined text-6xl text-red-500 mb-4">error</span>
        <h2 className="text-xl font-bold mb-2">获取详情失败</h2>
        <p className="text-gray-500 mb-6">{error || '未找到该院校的调剂信息'}</p>
        <button onClick={handleBackToHome} className="bg-primary px-8 py-3 rounded-xl font-bold">返回首页</button>
      </div>
    );
  }

  // Helper to parse details JSON
  const details = data.details || {};
  const scoreReq = data.score_req || {};

  return (
    <div className="flex flex-col min-h-screen pb-32">
      <header className="sticky top-0 z-50 bg-background-dark/80 backdrop-blur-md p-4 flex items-center justify-between border-b border-gray-800/50">
        <button
          onClick={handleBackToHome}
          className="p-2 hover:bg-gray-800 rounded-full active:scale-90 transition-transform"
          aria-label="返回首页"
        >
          <span className="material-symbols-outlined">arrow_back</span>
        </button>
        <h2 className="font-bold text-lg">调剂详情</h2>
        <button className="p-2 hover:bg-gray-800 rounded-full">
          <span className="material-symbols-outlined">share</span>
        </button>
      </header>

      <main className="p-4 space-y-6">
        {/* Header Section */}
        <section className="flex gap-4 items-center">
          <div className="flex-1">
            <div className="flex gap-2 mb-1">
              <span className="text-[10px] text-primary bg-primary/10 px-2 rounded font-bold border border-primary/20">{data.major_code || '未知代码'}</span>
              <span className="text-[10px] text-gray-400 bg-gray-800 px-2 rounded">{data.status === 'Available' ? '正在招收' : '名额已满'}</span>
              <span className="text-[10px] text-gray-400 bg-gray-800 px-2 rounded">{data.degree_type || '学硕'}</span>
            </div>
            <h1 className="text-xl font-bold mb-1">{data.major_name}</h1>
            <p className="text-sm text-gray-400 flex items-center gap-1">
              <span className="material-symbols-outlined text-sm">school</span>
              {data.universities?.name}
            </p>
          </div>
        </section>

        {/* Info Grid */}
        <section className="grid grid-cols-3 gap-4">
          <div className="bg-surface-dark p-4 rounded-2xl border border-gray-800 text-center text-ellipsis overflow-hidden">
            <p className="text-xs text-gray-500 mb-1">名额</p>
            <p className="text-base font-bold truncate">{details.quota || '待定'}</p>
          </div>
          <div className="bg-surface-dark p-4 rounded-2xl border border-gray-800 text-center text-ellipsis overflow-hidden">
            <p className="text-xs text-gray-500 mb-1">更新时间</p>
            <p className="text-xs font-bold truncate">{new Date(data.last_updated).toLocaleDateString()}</p>
          </div>
          <div className="bg-surface-dark p-4 rounded-2xl border border-gray-800 text-center text-ellipsis overflow-hidden">
            <p className="text-xs text-gray-500 mb-1">复试比例</p>
            <p className="text-base font-bold truncate">{details.ratio || '1:1.2'}</p>
          </div>
        </section>

        {/* Requirements */}
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary">assignment_turned_in</span>
            <h3 className="font-bold text-lg">调剂要求</h3>
          </div>

          <div className="bg-surface-dark rounded-2xl p-6 border border-gray-800 space-y-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs text-gray-500 mb-2">初试总分要求</p>
                <div className="flex items-baseline gap-1">
                  <span className="text-primary text-2xl font-bold">≥ {scoreReq.total || 300}</span>
                  <span className="text-xs text-gray-500">分</span>
                </div>
              </div>
              <div className="text-right space-y-1">
                <p className="text-xs text-gray-500 mb-1">单科要求满足国家A线</p>
                <p className="text-[10px] text-gray-600">按官方公布标准执行</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-background-dark/50 p-4 rounded-xl border border-gray-800/50">
                <span className="material-symbols-outlined text-primary text-xl mb-2">translate</span>
                <p className="text-[10px] text-gray-500">外语等级</p>
                <p className="text-sm font-bold truncate">{details.english_req || '不限'}</p>
              </div>
              <div className="bg-background-dark/50 p-4 rounded-xl border border-gray-800/50">
                <span className="material-symbols-outlined text-orange-500 text-xl mb-2">school</span>
                <p className="text-[10px] text-gray-500">本科专业要求</p>
                <p className="text-sm font-bold truncate">{details.major_req || '相关专业'}</p>
              </div>
            </div>

            <div className="bg-background-dark/30 p-4 rounded-xl">
              <p className="text-[10px] text-gray-500 mb-2 uppercase tracking-wider font-bold">备注说明</p>
              <p className="text-xs text-gray-400 leading-relaxed">{details.remarks || data.content_summary || '暂无详细备注'}</p>
            </div>
          </div>
        </section>

        {/* User Interaction Area - Real Community Count */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-primary">forum</span>
              <h3 className="font-bold text-lg">考生交流 <span className="text-gray-500 text-sm font-normal">({commentCount})</span></h3>
            </div>
            <button className="text-gray-500 text-sm" onClick={() => navigate(`/community/${id}`)}>查看全部 &gt;</button>
          </div>

          <div
            onClick={() => navigate(`/community/${id}`)}
            className="bg-surface-dark rounded-2xl p-6 border border-gray-800 text-center cursor-pointer active:scale-95 transition-all"
          >
            <p className="text-sm text-gray-400">目前有 {commentCount} 条讨论，点击加入交流</p>
          </div>
        </section>

        {/* Contact info from Database */}
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary">contact_page</span>
            <h3 className="font-bold text-lg">联系方式</h3>
          </div>
          <div className="bg-surface-dark rounded-2xl overflow-hidden border border-gray-800">
            <div className="p-4 border-b border-gray-800 flex justify-between items-center">
              <div>
                <p className="text-[10px] text-gray-500">招生办公室</p>
                <p className="font-bold text-lg truncate w-40">{details.contacts?.phone || '见附件'}</p>
              </div>
              <a
                href={details.contacts?.phone ? `tel:${details.contacts.phone}` : '#'}
                className="flex items-center gap-1 bg-green-900/30 text-green-400 px-4 py-2 rounded-xl text-sm border border-green-800"
              >
                <span className="material-symbols-outlined text-sm">call</span>
                联系
              </a>
            </div>
            <div className="p-4 border-b border-gray-800 flex justify-between items-center">
              <div>
                <p className="text-[10px] text-gray-500">咨询邮箱</p>
                <p className="font-bold text-sm truncate w-48">{details.contacts?.email || '暂无数据'}</p>
              </div>
              <button
                onClick={() => details.contacts?.email && navigator.clipboard.writeText(details.contacts.email)}
                className="flex items-center gap-1 bg-gray-800 text-gray-300 px-4 py-2 rounded-xl text-sm border border-gray-700 active:scale-90"
              >
                <span className="material-symbols-outlined text-sm">content_copy</span>
                复制
              </button>
            </div>
            <div className="relative h-40 bg-gray-800 flex items-center justify-center">
              <img src={`https://picsum.photos/seed/${data.universities?.name}-map/500/300`} alt="Map" className="w-full h-full object-cover opacity-50" />
              <div className="absolute inset-0 bg-black/30 flex flex-col items-center justify-center p-4">
                <span className="material-symbols-outlined text-red-500 text-3xl mb-1">location_on</span>
                <p className="text-white text-center text-[10px] font-bold bg-black/60 px-3 py-1 rounded-full backdrop-blur-sm">
                  {data.universities?.location || '校本部招生办'}
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Action Bar */}
      <footer className="fixed bottom-0 left-0 right-0 p-4 bg-background-dark/95 backdrop-blur-md border-t border-gray-800/50 flex gap-3 max-w-md mx-auto z-40">
        <button
          onClick={() => data.raw_link && window.open(data.raw_link, '_blank')}
          className="flex-1 h-14 bg-surface-dark rounded-xl border border-gray-800 flex items-center justify-center gap-2 font-bold text-gray-300 active:bg-gray-800 transition-colors"
        >
          <span className="material-symbols-outlined text-sm">open_in_new</span>
          查看官网原文
        </button>
        <button className="flex-1 h-14 bg-primary rounded-xl flex items-center justify-center gap-2 font-bold text-white shadow-xl shadow-primary/20 active:scale-[0.98] transition-all">
          <span className="material-symbols-outlined text-sm">notifications_active</span>
          关注此动态
        </button>
      </footer>
    </div>
  );
};

export default UniversityDetail;
