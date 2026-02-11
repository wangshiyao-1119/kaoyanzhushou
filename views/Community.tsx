import React, { useState, useRef, useMemo, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import { useAuth } from '../AuthContext';

interface Reply {
  id: string;
  author: string;
  avatar: string;
  content: string;
  time: string;
  user_id: string;
}

interface Thread {
  id: string;
  author: string;
  avatar: string;
  time: string;
  content: string;
  tags?: string[];
  likes: number;
  isLiked?: boolean;
  repliesList: Reply[];
  user_id: string;
}

const Community: React.FC = () => {
  const navigate = useNavigate();
  const { id: adjustment_id } = useParams(); // This is the adjustment_info.id
  const { session } = useAuth();
  const inputRef = useRef<HTMLInputElement>(null);

  const [threads, setThreads] = useState<Thread[]>([]);
  const [loading, setLoading] = useState(true);
  const [replyTarget, setReplyTarget] = useState<{ id: string, author: string } | null>(null);
  const [inputText, setInputText] = useState('');
  const [universityInfo, setUniversityInfo] = useState<{ name: string, level?: string, logo_url?: string, uni_id?: string }>({
    name: '正在加载...'
  });

  // Derived university data based on ID for the banner
  const universityData = useMemo(() => {
    const name = universityInfo.name || '未知院校';
    const is985 = universityInfo.level?.includes('985') || false; // Assuming level contains '985' or '211'
    const isDoubleFirst = universityInfo.level?.includes('双一流') || false;
    return {
      name: name,
      major: '计算机科学与技术', // This might need to be fetched from adjustment_info too
      rating: '4.8', // This might need to be fetched or calculated
      is985: is985,
      isDoubleFirst: isDoubleFirst,
      discussionCount: threads.length + ' 条讨论',
      logoUrl: universityInfo.logo_url || `https://picsum.photos/seed/${name}/200/200`
    };
  }, [universityInfo, threads.length]);

  // Fetch University Info and Threads
  const fetchData = async () => {
    setLoading(true);
    try {
      // 1. Fetch University Info via adjustment_id
      const { data: adjData, error: adjError } = await supabase
        .from('adjustment_info')
        .select('*, universities:uni_id(*)')
        .eq('id', adjustment_id)
        .single();

      if (adjError) {
        console.error('Error fetching adjustment info:', adjError);
        setUniversityInfo({ name: '未知院校' });
        // If adjustment_id is invalid, we can't fetch posts, so set threads to empty
        setThreads([]);
        setLoading(false);
        return;
      }

      let currentUniId: string | undefined;
      if (adjData) {
        currentUniId = adjData.uni_id;
        setUniversityInfo({
          name: adjData.universities?.name || '未知院校',
          level: adjData.universities?.level,
          logo_url: adjData.universities?.logo_url,
          uni_id: adjData.uni_id
        });
      } else {
        setUniversityInfo({ name: '未知院校' });
        setThreads([]);
        setLoading(false);
        return;
      }

      // 2. Fetch all posts for this university (using uni_id from adjustment_info)
      const { data: threadData, error: threadError } = await supabase
        .from('community_posts')
        .select(`
          *,
          profiles:user_id (nickname, avatar_url),
          post_likes(user_id)
        `)
        .eq('uni_id', currentUniId) // Filter by the actual uni_id
        .order('created_at', { ascending: false });

      if (threadError) throw threadError;

      if (threadData) {
        const allPosts = threadData.map(post => ({
          ...post,
          isLiked: post.post_likes?.some((l: any) => l.user_id === session?.user?.id),
          replies: [] as Reply[]
        }));

        const posts = allPosts.filter(p => !p.parent_id);
        const replies = allPosts.filter(p => p.parent_id);

        const mappedThreads: Thread[] = posts.map(p => ({
          id: p.id,
          author: p.profiles?.nickname || '匿名用户',
          avatar: p.profiles?.avatar_url || 'https://picsum.photos/seed/default/100/100',
          time: new Date(p.created_at).toLocaleString(),
          content: p.content,
          likes: p.likes_count || 0,
          isLiked: p.isLiked,
          user_id: p.user_id,
          repliesList: replies
            .filter(r => r.parent_id === p.id)
            .map(r => ({
              id: r.id,
              author: r.profiles?.nickname || '匿名用户',
              avatar: r.profiles?.avatar_url || 'https://picsum.photos/seed/default/100/100',
              content: r.content,
              time: new Date(r.created_at).toLocaleString(),
              user_id: r.user_id
            }))
        }));

        setThreads(mappedThreads);
      }
    } catch (error) {
      console.error('Error fetching community data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [adjustment_id, session?.user?.id]);

  const handleLike = async (threadId: string) => {
    if (!session?.user) {
      alert('请先登录后点赞');
      return;
    }

    const thread = threads.find(t => t.id === threadId);
    if (!thread) return;

    try {
      if (thread.isLiked) {
        // Unlike
        await supabase
          .from('post_likes')
          .delete()
          .match({ post_id: threadId, user_id: session.user.id });
      } else {
        // Like
        await supabase
          .from('post_likes')
          .insert({ post_id: threadId, user_id: session.user.id });
      }
      // Re-fetch or update local state for speed
      fetchData();
    } catch (error) {
      console.error('Error handling like:', error);
    }
  };

  const handleReplyClick = (threadId: string, author: string) => {
    setReplyTarget({ id: threadId, author });
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  const handleSend = async () => {
    const trimmedText = inputText.trim();
    if (!trimmedText || !session?.user) return;

    try {
      // Get uni_id for this adjustment first (if not already cached)
      const { data: adjData } = await supabase
        .from('adjustment_info')
        .select('uni_id')
        .eq('id', adjustment_id)
        .single();

      const { error } = await supabase
        .from('community_posts')
        .insert({
          user_id: session.user.id,
          content: trimmedText,
          parent_id: replyTarget?.id || null,
          uni_id: adjData?.uni_id
        });

      if (error) throw error;

      setInputText('');
      setReplyTarget(null);
      fetchData(); // Refresh list
    } catch (error) {
      console.error('Error sending post:', error);
      alert('发送失败，请稍后重试');
    }
  };

  return (
    <div className="flex flex-col min-h-screen pb-40">
      <header className="p-4 flex items-center justify-between border-b border-gray-800/50 sticky top-0 bg-background-dark/80 backdrop-blur-md z-50">
        <button
          onClick={() => navigate(-1)}
          className="p-2 hover:bg-gray-800 rounded-full active:scale-90 transition-transform"
        >
          <span className="material-symbols-outlined">arrow_back</span>
        </button>
        <h2 className="font-bold text-lg">调剂交流区</h2>
        <div className="w-10"></div>
      </header>

      {/* Dynamic University Card Summary */}
      <section className="px-4 py-2 mt-2">
        <div className="bg-surface-dark rounded-3xl p-6 border border-gray-800 flex gap-4 items-start">
          <div className="flex-1">
            <div className="flex justify-between items-start">
              <h3 className="text-xl font-bold">{universityInfo.name}</h3>
              <div className="flex items-center gap-1 bg-orange-900/30 text-orange-400 px-2 py-0.5 rounded-full text-[10px] border border-orange-800">
                <span className="material-symbols-outlined text-[12px] fill-1">local_fire_department</span>
                4.8
              </div>
            </div>
            <p className="text-sm text-gray-500 mb-2">计算机科学与技术</p>
            <div className="flex gap-2 items-center">
              {universityInfo.level === '985' && <span className="text-[10px] bg-blue-900/30 text-blue-400 px-2 rounded border border-blue-800">985</span>}
              <span className="text-[10px] text-gray-600">{threads.length} 条讨论</span>
            </div>
          </div>
        </div>
      </section>

      {/* Threads */}
      <section className="px-4 py-6 space-y-10">
        {loading ? (
          <div className="text-center py-20 text-gray-500">加载中...</div>
        ) : threads.length === 0 ? (
          <div className="text-center py-20 text-gray-500">暂无讨论，快来占个楼吧！</div>
        ) : (
          threads.map(thread => (
            <div key={thread.id} className="animate-in fade-in slide-in-from-top-2 duration-300">
              <div className="flex gap-3">
                <img src={thread.avatar} alt={thread.author} className="w-10 h-10 rounded-full border border-gray-800 shrink-0 object-cover" />
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center mb-1">
                    <h4 className="font-bold text-sm text-gray-100">{thread.author}</h4>
                    <span className="text-[10px] text-gray-600">{thread.time}</span>
                  </div>
                  <p className="text-sm text-gray-300 leading-relaxed mb-3 break-words whitespace-pre-wrap">{thread.content}</p>

                  <div className="flex gap-6 items-center">
                    <button
                      onClick={() => handleLike(thread.id)}
                      className={`flex items-center gap-1 transition-all active:scale-90 border rounded-md px-2 py-1 ${thread.isLiked ? 'text-primary border-primary/40 bg-primary/10' : 'text-gray-500 border-gray-800 hover:text-white hover:border-gray-700'}`}
                    >
                      <span className={`material-symbols-outlined text-lg ${thread.isLiked ? 'fill-1' : ''}`}>thumb_up</span>
                      <span className="text-xs">{thread.likes || ''}</span>
                    </button>
                    <button
                      onClick={() => handleReplyClick(thread.id, thread.author)}
                      className={`flex items-center gap-1 transition-colors border rounded-md px-2 py-1 ${replyTarget?.id === thread.id ? 'text-primary border-primary bg-primary/5' : 'text-gray-500 border-gray-800 hover:text-white hover:border-gray-700'}`}
                    >
                      <span className="material-symbols-outlined text-lg">chat_bubble</span>
                      <span className="text-xs">回复</span>
                    </button>
                  </div>

                  {thread.repliesList.length > 0 && (
                    <div className="mt-5 space-y-5 pl-4 border-l-2 border-gray-800/60">
                      {thread.repliesList.map(reply => (
                        <div key={reply.id} className="animate-in fade-in slide-in-from-left-2 duration-300">
                          <div className="flex items-start gap-3">
                            <img src={reply.avatar} alt={reply.author} className="w-6 h-6 rounded-full shrink-0 object-cover" />
                            <div className="flex-1 min-w-0">
                              <div className="flex justify-between items-center mb-0.5">
                                <span className="text-xs font-bold text-gray-200">{reply.author}</span>
                                <span className="text-[10px] text-gray-600">{reply.time}</span>
                              </div>
                              <p className="text-xs text-gray-400 leading-relaxed break-words whitespace-pre-wrap">{reply.content}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              {thread.id !== threads[threads.length - 1].id && <hr className="border-gray-800/40 mt-10" />}
            </div>
          ))
        )}
      </section>

      <footer className="fixed bottom-0 left-0 right-0 p-4 pb-10 bg-background-dark/95 backdrop-blur-lg border-t border-gray-800/50 max-w-md mx-auto z-50">
        <div className="flex gap-3 items-center">
          <div className="flex-1 relative">
            <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 text-xl">edit</span>
            <input
              ref={inputRef}
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={replyTarget ? `回复 @${replyTarget.author}...` : "说点什么吧..."}
              className="w-full bg-surface-dark border-none rounded-full pl-12 pr-10 h-14 text-sm focus:ring-2 focus:ring-primary/50 text-white placeholder-gray-600 transition-all font-medium"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleSend();
                }
              }}
            />
            {replyTarget && (
              <button
                onClick={() => setReplyTarget(null)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-600 hover:text-gray-400"
              >
                <span className="material-symbols-outlined text-lg">close</span>
              </button>
            )}
          </div>
          <button
            onClick={handleSend}
            disabled={!inputText.trim()}
            className={`w-14 h-14 rounded-full flex items-center justify-center text-white shadow-lg transition-all active:scale-90 ${inputText.trim() ? 'bg-primary shadow-primary/30' : 'bg-gray-800 opacity-40'}`}
            aria-label="发送"
          >
            <span className="material-symbols-outlined text-2xl">send</span>
          </button>
        </div>
      </footer>
    </div>
  );
};

export default Community;
