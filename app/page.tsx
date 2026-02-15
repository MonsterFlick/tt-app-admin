'use client';

import React, { useState, useEffect, useCallback } from 'react';

// Types
type Category = 'crime' | 'tech' | 'memes' | 'politics' | 'ai' | 'news';

interface Post {
  id: string;
  title: string;
  content: string;
  category: Category;
  author_id: string;
  created_at: string;
  like_count: number;
  comment_count: number;
  media_url?: string;
  media_type?: string;
  thumbnail_url?: string;
  tags?: string[];
  is_reel?: boolean;
}

interface User {
  id: string;
  username: string;
  display_name: string;
  avatar_url: string;
}

const CATEGORIES: { id: Category; label: string; emoji: string; color: string }[] = [
  { id: 'crime', label: 'Crime', emoji: '🔍', color: 'bg-red-500' },
  { id: 'tech', label: 'Tech', emoji: '💻', color: 'bg-blue-500' },
  { id: 'memes', label: 'Memes', emoji: '😂', color: 'bg-yellow-500' },
  { id: 'politics', label: 'Politics', emoji: '🗳️', color: 'bg-purple-500' },
  { id: 'ai', label: 'AI', emoji: '🤖', color: 'bg-emerald-500' },
  { id: 'news', label: 'News', emoji: '📰', color: 'bg-slate-500' },
];

const SCREENSHOTS = [
  '/Screenshot_2026-02-15-17-59-13-96_f73b71075b1de7323614b647fe394240.jpg',
  '/Screenshot_2026-02-15-17-59-20-23_f73b71075b1de7323614b647fe394240.jpg',
  '/Screenshot_2026-02-15-17-59-28-91_f73b71075b1de7323614b647fe394240.jpg',
  '/Screenshot_2026-02-15-17-59-36-16_f73b71075b1de7323614b647fe394240.jpg',
  '/Screenshot_2026-02-15-18-00-12-00_f73b71075b1de7323614b647fe394240.jpg',
  '/Screenshot_2026-02-15-18-00-16-92_f73b71075b1de7323614b647fe394240.jpg',
  '/Screenshot_2026-02-15-18-00-37-89_f73b71075b1de7323614b647fe394240.jpg',
];

const DOCS_CONTENT = `
CORE FEATURES
• Category Tab: Stories-style category selection at the top.
• Feed: Instagram/Pinterest hybrid feed.
• Interactions: Like, Comment (with bottom sheet), Share.
• Gamification: Points system, Leaderboard, Badges.
• Notifications: Real-time updates.
• AI Trends: Interaction and chat with AI.

TECHNICAL STACK
• Frontend: React Native (Expo) - fast development.
• Backend: Supabase (PostgreSQL, Auth, Realtime).
• State Management: React Context / Zustand.
• Navigation: Expo Router.

USER FLOW
1. Onboarding: Username selection -> Interest selection.
2. Homescreen: Category filter -> Feed scroll.
3. Post Creation: Simple text/media upload.

FUTURE IMPROVEMENTS
• AI Content Generation.
• Advanced Analytics for Users.
• Monetization (Creator Fund).
`;

export default function DashboardPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [form, setForm] = useState({
    title: '', content: '', category: 'tech' as Category,
    media_url: '', media_type: '', thumbnail_url: '',
    tags: '', is_reel: false, author_id: '',
  });

  const loadData = useCallback(async () => {
    try {
      const [postsRes, usersRes] = await Promise.all([
        fetch('/api/posts'),
        fetch('/api/users')
      ]);
      if (postsRes.ok) setPosts(await postsRes.json());
      if (usersRes.ok) setUsers(await usersRes.json());
    } catch { } finally { setLoading(false); }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title || !form.content || !form.author_id) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          tags: form.tags.split(',').map(t => t.trim()).filter(Boolean),
          media_url: form.media_url || null,
          media_type: form.media_type || null,
          thumbnail_url: form.thumbnail_url || null,
        }),
      });
      if (res.ok) {
        setShowForm(false);
        setForm({ title: '', content: '', category: 'tech', media_url: '', media_type: '', thumbnail_url: '', tags: '', is_reel: false, author_id: form.author_id });
        loadData();
      }
    } catch { } finally { setSubmitting(false); }
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this post?')) return;
    try {
      await fetch(`/api/posts?id=${id}`, { method: 'DELETE' });
      setPosts(p => p.filter(x => x.id !== id));
    } catch { }
  }

  function handleLogout() {
    document.cookie = 'admin_session=; Path=/; Max-Age=0';
    window.location.href = '/login';
  }

  return (
    <div className="min-h-screen bg-[#020617] text-slate-300 font-sans selection:bg-indigo-500/30">

      {/* Header */}
      <header className="fixed top-0 inset-x-0 z-50 border-b border-white/5 bg-[#020617]/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold shadow-lg shadow-indigo-500/20">
              TT
            </div>
            <h1 className="text-sm font-semibold text-white tracking-wide uppercase">TT App Demo</h1>
          </div>
          <div className="flex items-center gap-4">
            <button onClick={() => document.getElementById('docs')?.scrollIntoView({ behavior: 'smooth' })} className="text-sm font-medium text-slate-400 hover:text-white transition-colors">
              Docs
            </button>
            <button onClick={handleLogout} className="text-sm font-medium text-slate-400 hover:text-white transition-colors">
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 md:px-8 space-y-32 pb-32">

        {/* HERO SECTION */}
        <section className="relative pt-40 md:pt-48 text-center">
          <div className="space-y-8 max-w-3xl mx-auto">

            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-xs font-medium text-slate-300">
              <span className="relative flex h-2 w-2">
                <span className="animate-pulse absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              Live Preview v0.1
            </div>

            <h2 className="text-5xl md:text-7xl font-bold text-white tracking-tight leading-[1.1]">
              Built in a rapid <br className="hidden md:block" />
              <span className="text-indigo-400">8-hour sprint</span>.
            </h2>

            <p className="text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed">
              A proof-of-concept social platform featuring real-time feeds and gamification. Note: You may encounter edge cases.
            </p>

            <div className="flex flex-col md:flex-row items-stretch justify-center gap-6 pt-8">
              {/* Download Card */}
              <div className="group relative w-full md:w-auto">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl opacity-50 blur group-hover:opacity-75 transition duration-1000 group-hover:duration-200"></div>
                <a href="https://drive.google.com/file/d/1vgMj9FPm7sdbSUDGz-_yzTHkjCCyJMpv/view?usp=sharing" target="_blank" rel="noopener noreferrer" className="relative flex items-center justify-center gap-3 w-full md:w-72 h-full bg-slate-950 rounded-xl px-8 py-5 border border-white/10 hover:bg-slate-900 transition-colors">
                  <svg className="w-6 h-6 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  <div className="text-left">
                    <div className="text-white font-bold text-lg leading-none">Download APK</div>
                    <div className="text-slate-500 text-xs mt-1">Version 0.1 • Android</div>
                  </div>
                </a>
              </div>

              {/* Credentials Card */}
              <div className="w-full md:w-auto bg-slate-900/50 rounded-2xl border border-white/5 p-6 text-left backdrop-blur-sm flex flex-col justify-center min-w-[320px]">
                <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4">Demo Credentials</div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-4 p-2 rounded-lg bg-black/20 border border-white/5 group hover:border-white/10 transition-colors cursor-pointer" onClick={() => navigator.clipboard.writeText('ttdemo@omthakur.in')}>
                    <div className="text-xs text-slate-500">Email</div>
                    <code className="text-sm font-mono text-indigo-300">ttdemo@omthakur.in</code>
                  </div>
                  <div className="flex items-center justify-between gap-4 p-2 rounded-lg bg-black/20 border border-white/5 group hover:border-white/10 transition-colors cursor-pointer" onClick={() => navigator.clipboard.writeText('ttdemo@omthakur.in')}>
                    <div className="text-xs text-slate-500">Pass</div>
                    <code className="text-sm font-mono text-indigo-300">ttdemo@omthakur.in</code>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* SCREENSHOTS */}
        <section className="space-y-8">
          <div className="flex items-end justify-between border-b border-white/5 pb-6">
            <h3 className="text-3xl font-bold text-white tracking-tight">App Interface</h3>
            <span className="text-sm text-slate-500 hidden md:block">Click any screenshot to expand</span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-6">
            {SCREENSHOTS.map((src, i) => (
              <div key={i}
                onClick={() => setLightboxIndex(i)}
                className="group relative aspect-[9/19] rounded-2xl overflow-hidden bg-slate-900 border border-white/10 hover:border-indigo-500/50 cursor-pointer shadow-lg hover:shadow-indigo-500/10 transition-all duration-300 hover:-translate-y-1">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={src}
                  alt={`App Screenshot ${i + 1}`}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
              </div>
            ))}
          </div>
        </section>

        {/* DOCUMENTATION */}
        <section id="docs" className="grid lg:grid-cols-12 gap-12">
          <div className="lg:col-span-4 space-y-8">
            <div>
              <h3 className="text-3xl font-bold text-white tracking-tight mb-4">Documentation</h3>
              <p className="text-slate-400 text-lg leading-relaxed">
                An overview of the system architecture, features, and technical decisions made during the 8-hour sprint.
              </p>
            </div>

            <div className="p-6 rounded-3xl bg-slate-900 border border-white/5 space-y-6">
              <h4 className="font-semibold text-white">Developer Contact</h4>
              <ul className="space-y-4">
                <li>
                  <a href="mailto:omthakur2366@gmail.com" className="flex items-center gap-3 text-sm text-slate-400 hover:text-indigo-400 transition-colors">
                    <span className="p-2 rounded-lg bg-white/5">📧</span>
                    <span>omthakur2366@gmail.com</span>
                  </a>
                </li>
                <li>
                  <div className="flex items-center gap-3 text-sm text-slate-400">
                    <span className="p-2 rounded-lg bg-white/5">📱</span>
                    <span>+91 7756898550</span>
                  </div>
                </li>
                <li>
                  <a href="https://omthakur.in" target="_blank" className="flex items-center gap-3 text-sm text-slate-400 hover:text-indigo-400 transition-colors">
                    <span className="p-2 rounded-lg bg-white/5">🌐</span>
                    <span>omthakur.in</span>
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="lg:col-span-8">
            <div className="prose prose-invert prose-slate max-w-none">
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <h4 className="text-lg font-semibold text-white mb-4 border-l-2 border-indigo-500 pl-3">Design & Features</h4>
                  <ul className="space-y-3 text-sm text-slate-400">
                    <li><strong className="text-slate-200">Category Tab:</strong> Stories-style selection.</li>
                    <li><strong className="text-slate-200">Feed:</strong> Hybrid vertical scroll.</li>
                    <li><strong className="text-slate-200">AI Trends:</strong> Interaction and chat with AI.</li>
                  </ul>
                </div>
                <div>
                  <h4 className="text-lg font-semibold text-white mb-4 border-l-2 border-purple-500 pl-3">Tech Context</h4>
                  <ul className="space-y-3 text-sm text-slate-400">
                    <li><strong className="text-slate-200">Frontend:</strong> React Native Expo</li>
                    <li><strong className="text-slate-200">Backend:</strong> Supabase & Redis</li>
                    <li><strong className="text-slate-200">Realtime:</strong> Socket based updates</li>
                  </ul>
                </div>
              </div>
              <div className="mt-8 p-6 rounded-2xl bg-white/5 border border-white/5">
                <h4 className="text-white font-medium mb-2">Note on Scalability</h4>
                <p className="text-sm text-slate-400 leading-relaxed m-0">
                  The current architecture uses a modular pattern to allow for easy scaling of the feed generation service and the AI trend analysis worker independently.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ADMIN TOOLS */}
        <section className="pt-12 border-t border-white/5">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-2xl font-bold text-white tracking-tight">Admin Console</h3>
            <button onClick={() => setShowForm(!showForm)} className="px-4 py-2 bg-white text-slate-900 rounded-lg text-sm font-semibold hover:bg-slate-200 transition-colors">
              {showForm ? 'Cancel Action' : 'Create Post'}
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-4 mb-8">
            <div className="bg-slate-900 p-6 rounded-2xl border border-white/5">
              <div className="text-3xl font-bold text-white mb-1">{posts.length}</div>
              <div className="text-sm font-medium text-slate-500">Active Posts</div>
            </div>
            <div className="bg-slate-900 p-6 rounded-2xl border border-white/5">
              <div className="text-3xl font-bold text-white mb-1">{posts.reduce((acc, p) => acc + p.like_count + p.comment_count, 0)}</div>
              <div className="text-sm font-medium text-slate-500">Total Interactions</div>
            </div>
          </div>

          {showForm ? (
            <form onSubmit={handleCreate} className="space-y-6 bg-slate-900 p-6 rounded-2xl border border-white/5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase text-slate-500 tracking-wider">Author</label>
                  <select className="w-full px-4 py-3 rounded-xl bg-black/20 border border-white/10 text-white text-sm focus:border-indigo-500 focus:outline-none transition-colors" value={form.author_id} onChange={e => setForm(f => ({ ...f, author_id: e.target.value }))} required>
                    <option value="">Select Author</option>
                    {users.map(u => (
                      <option key={u.id} value={u.id}>{u.display_name}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase text-slate-500 tracking-wider">Category</label>
                  <select className="w-full px-4 py-3 rounded-xl bg-black/20 border border-white/10 text-white text-sm focus:border-indigo-500 focus:outline-none transition-colors" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value as Category }))}>
                    {CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.emoji} {c.label}</option>)}
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase text-slate-500 tracking-wider">Content</label>
                <input className="w-full px-4 py-3 rounded-xl bg-black/20 border border-white/10 text-white text-sm focus:border-indigo-500 focus:outline-none transition-colors mb-3" placeholder="Post Title" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} required />
                <textarea className="w-full px-4 py-3 rounded-xl bg-black/20 border border-white/10 text-white text-sm focus:border-indigo-500 focus:outline-none transition-colors" rows={4} placeholder="Write your post content..." value={form.content} onChange={e => setForm(f => ({ ...f, content: e.target.value }))} required />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase text-slate-500 tracking-wider">Media URL</label>
                  <input className="w-full px-4 py-3 rounded-xl bg-black/20 border border-white/10 text-white text-sm focus:border-indigo-500 focus:outline-none transition-colors" placeholder="https://..." value={form.media_url} onChange={e => setForm(f => ({ ...f, media_url: e.target.value }))} />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase text-slate-500 tracking-wider">Thumbnail URL</label>
                  <input className="w-full px-4 py-3 rounded-xl bg-black/20 border border-white/10 text-white text-sm focus:border-indigo-500 focus:outline-none transition-colors" placeholder="https://..." value={form.thumbnail_url} onChange={e => setForm(f => ({ ...f, thumbnail_url: e.target.value }))} />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase text-slate-500 tracking-wider">Media Type</label>
                  <select className="w-full px-4 py-3 rounded-xl bg-black/20 border border-white/10 text-white text-sm focus:border-indigo-500 focus:outline-none transition-colors" value={form.media_type} onChange={e => setForm(f => ({ ...f, media_type: e.target.value }))}>
                    <option value="">None</option>
                    <option value="image">Image</option>
                    <option value="video">Video</option>
                  </select>
                </div>
                <div className="md:col-span-2 space-y-2">
                  <label className="text-xs font-semibold uppercase text-slate-500 tracking-wider">Tags</label>
                  <input className="w-full px-4 py-3 rounded-xl bg-black/20 border border-white/10 text-white text-sm focus:border-indigo-500 focus:outline-none transition-colors" placeholder="news, tech, ai (comma separated)" value={form.tags} onChange={e => setForm(f => ({ ...f, tags: e.target.value }))} />
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-black/20 border border-white/5 cursor-pointer" onClick={() => setForm(f => ({ ...f, is_reel: !f.is_reel }))}>
                  <input type="checkbox" id="is_reel" className="w-4 h-4 rounded border-slate-700 text-indigo-600 focus:ring-indigo-500 bg-transparent" checked={form.is_reel} onChange={e => setForm(f => ({ ...f, is_reel: e.target.checked }))} />
                  <label htmlFor="is_reel" className="text-sm text-slate-300 font-medium cursor-pointer">Mark as Reel / AI Trend</label>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-white/5">
                <button type="button" onClick={() => setShowForm(false)} className="px-6 py-3 rounded-xl text-slate-400 hover:text-white text-sm font-medium transition-colors">Cancel</button>
                <button type="submit" disabled={submitting} className="px-8 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-bold shadow-lg shadow-indigo-500/20 transition-all">
                  {submitting ? 'Publishing...' : 'Publish Post'}
                </button>
              </div>
            </form>
          ) : (
            <div className="grid gap-4">
              {posts.length === 0 ? (
                <div className="text-center py-16 border border-dashed border-white/10 rounded-2xl">
                  <p className="text-slate-500 mb-2">No posts found</p>
                  <button onClick={() => setShowForm(true)} className="text-indigo-400 hover:text-indigo-300 text-sm font-medium">Create your first post</button>
                </div>
              ) : (
                posts.map(post => (
                  <div key={post.id} className="group p-5 rounded-2xl bg-white/5 border border-white/5 hover:border-white/10 transition-all flex items-start justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-semibold px-2 py-1 rounded bg-black/30 text-slate-300 border border-white/5">
                          {CATEGORIES.find(c => c.id === post.category)?.emoji} {post.category}
                        </span>
                        {post.is_reel && <span className="text-[10px] uppercase font-bold text-pink-500 tracking-wider">Reel</span>}
                        <span className="text-xs text-slate-500">
                          {users.find(u => u.id === post.author_id)?.display_name || 'Unknown User'}
                        </span>
                      </div>
                      <h4 className="font-semibold text-white text-lg">{post.title}</h4>
                      <p className="text-sm text-slate-400 line-clamp-2 max-w-2xl">{post.content}</p>
                      <div className="flex items-center gap-4 text-xs text-slate-500 mt-2">
                        <span className="flex items-center gap-1">❤️ {post.like_count}</span>
                        <span className="flex items-center gap-1">💬 {post.comment_count}</span>
                        {post.tags && post.tags.length > 0 && <span>#{post.tags.join(' #')}</span>}
                      </div>
                    </div>
                    <button onClick={() => handleDelete(post.id)} className="p-2 text-slate-600 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                ))
              )}
            </div>
          )}
        </section>

      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 py-12 text-center">
        <p className="text-slate-500 text-sm">© 2026 Om Thakur. All rights reserved.</p>
        <p className="text-slate-600 text-xs mt-2">Built for the future of social interaction.</p>
      </footer>

      {/* Lightbox */}
      {lightboxIndex !== null && (
        <div className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-xl flex items-center justify-center p-6 md:p-12 animate-in fade-in duration-200" onClick={() => setLightboxIndex(null)}>
          <button onClick={() => setLightboxIndex(null)} className="absolute top-6 right-6 text-white/50 hover:text-white transition-colors z-50 p-2">
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          {/* Controls */}
          <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 flex justify-between px-4 md:px-8 pointer-events-none">
            <button
              onClick={(e) => { e.stopPropagation(); if (lightboxIndex > 0) setLightboxIndex(lightboxIndex - 1); }}
              className={`pointer-events-auto p-4 rounded-full bg-white/10 hover:bg-white/20 text-white backdrop-blur-md transition-all ${lightboxIndex === 0 ? 'opacity-0 cursor-default' : 'opacity-100'}`}
            >
              <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>

            <button
              onClick={(e) => { e.stopPropagation(); if (lightboxIndex < SCREENSHOTS.length - 1) setLightboxIndex(lightboxIndex + 1); }}
              className={`pointer-events-auto p-4 rounded-full bg-white/10 hover:bg-white/20 text-white backdrop-blur-md transition-all ${lightboxIndex === SCREENSHOTS.length - 1 ? 'opacity-0 cursor-default' : 'opacity-100'}`}
            >
              <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>

          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={SCREENSHOTS[lightboxIndex]}
            alt={`Preview ${lightboxIndex + 1}`}
            className="w-auto h-auto max-w-full max-h-full object-contain shadow-2xl rounded-lg"
            onClick={e => e.stopPropagation()}
          />

          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full bg-black/50 backdrop-blur-md border border-white/10 text-xs text-white/70">
            {lightboxIndex + 1} / {SCREENSHOTS.length}
          </div>
        </div>
      )}
    </div>
  );
}
