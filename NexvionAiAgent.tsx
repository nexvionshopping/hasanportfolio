import React, { useState, useRef, useEffect } from 'react';
import {
  X, Minus, Plus, History, Send, Paperclip, Copy, Check, Download,
  RotateCcw, Square, Trash2, Sparkles, Image as ImageIcon, Globe,
  MessageSquare, Smartphone, Monitor, Code2, AlertTriangle, FileText
} from 'lucide-react';

type AgentMode = 'chat' | 'image' | 'website';

interface Attachment {
  id: string;
  name: string;
  size: number;
  mimeType: string;
  isImage: boolean;
  previewUrl?: string;
  dataBase64?: string;
  textContent?: string;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  attachments?: { name: string; isImage: boolean; previewUrl?: string }[];
  timestamp: string;
  error?: boolean;
}

interface ChatSession {
  id: string;
  title: string;
  messages: ChatMessage[];
  updatedAt: string;
}

const WELCOME_MSG: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  content:
    "Hello! Welcome to NEXVION AI AGENT. I'm your intelligent creative assistant. I can help you create websites, images, logos, code, analyze documents and explore creative ideas. What would you like to create today?",
  timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
};

const HISTORY_KEY = 'nexvion_ai_agent_history_v1';

function extractHtmlBlock(text: string): string | null {
  const m = text.match(/```html\s*([\s\S]*?)```/i);
  if (m && m[1]) return m[1].trim();
  const anyBlock = text.match(/```\s*(<!DOCTYPE html[\s\S]*?)```/i);
  return anyBlock && anyBlock[1] ? anyBlock[1].trim() : null;
}

function downloadFile(content: string, filename: string, mime = 'text/plain') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

const NexvionBotIcon: React.FC = () => (
  <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" className="w-full h-full block" aria-hidden="true">
    <defs>
      <radialGradient id="nexBg" cx="50%" cy="35%" r="70%">
        <stop offset="0%" stopColor="#172554" />
        <stop offset="55%" stopColor="#0a0f22" />
        <stop offset="100%" stopColor="#05070e" />
      </radialGradient>
      <linearGradient id="nexHead" x1="20%" y1="10%" x2="80%" y2="95%">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="55%" stopColor="#DCE4F0" />
        <stop offset="100%" stopColor="#8B9BB4" />
      </linearGradient>
      <linearGradient id="nexGold" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FDE68A" />
        <stop offset="50%" stopColor="#F5B942" />
        <stop offset="100%" stopColor="#B45309" />
      </linearGradient>
      <linearGradient id="nexRed" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#FF3B5C" />
        <stop offset="100%" stopColor="#9F1239" />
      </linearGradient>
      <linearGradient id="nexVisor" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#1e293b" />
        <stop offset="45%" stopColor="#090d1a" />
        <stop offset="100%" stopColor="#02040a" />
      </linearGradient>
      <filter id="nexEyeGlow" x="-40%" y="-40%" width="180%" height="180%">
        <feGaussianBlur stdDeviation="2.2" result="b" />
        <feMerge>
          <feMergeNode in="b" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
    <rect width="100" height="100" fill="url(#nexBg)" />
    <circle cx="50" cy="48" r="38" fill="rgba(56,189,248,0.12)" />
    <line x1="24" y1="36" x2="19" y2="21" stroke="url(#nexGold)" strokeWidth="3.2" strokeLinecap="round" />
    <circle cx="19" cy="20" r="3.2" fill="#EF233C" />
    <line x1="76" y1="36" x2="81" y2="21" stroke="url(#nexGold)" strokeWidth="3.2" strokeLinecap="round" />
    <circle cx="81" cy="20" r="3.2" fill="#38BDF8" />
    <rect x="8" y="39" width="11" height="26" rx="5.5" fill="url(#nexRed)" stroke="url(#nexGold)" strokeWidth="2" />
    <rect x="81" y="39" width="11" height="26" rx="5.5" fill="url(#nexRed)" stroke="url(#nexGold)" strokeWidth="2" />
    <path d="M 18 46 A 32 30 0 0 1 82 46" fill="none" stroke="url(#nexGold)" strokeWidth="4.2" strokeLinecap="round" />
    <rect x="17" y="25" width="66" height="53" rx="26" fill="url(#nexHead)" />
    <ellipse cx="42" cy="33" rx="18" ry="6" fill="rgba(255,255,255,0.65)" />
    <rect x="25" y="38" width="50" height="29" rx="13" fill="url(#nexVisor)" stroke="#334155" strokeWidth="1.4" />
    <path d="M 30 43 C 42 40, 58 40, 68 43 L 64 50 C 52 46, 40 46, 30 49 Z" fill="rgba(255,255,255,0.09)" />
    <g className="nex-bot-eyes" filter="url(#nexEyeGlow)" stroke="#38BDF8" strokeWidth="4.2" strokeLinecap="round" fill="none">
      <path d="M 34 54 Q 40 45 46 54" />
      <path d="M 54 54 Q 60 45 66 54" />
    </g>
    <path d="M 38 78 Q 50 85 62 78" fill="none" stroke="url(#nexGold)" strokeWidth="3" strokeLinecap="round" />
  </svg>
);

export const NexvionAiAgent: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [mode, setMode] = useState<AgentMode>('chat');
  const [showHistory, setShowHistory] = useState(false);
  const [sessions, setSessions] = useState<ChatSession[]>(() => {
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [activeSessionId, setActiveSessionId] = useState<string>(() => `sess_${Date.now()}`);
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MSG]);
  const [input, setInput] = useState('');
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  // Image generator state
  const [imgPrompt, setImgPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState('1:1');
  const [genImgUrl, setGenImgUrl] = useState<string | null>(null);
  const [genImgLoading, setGenImgLoading] = useState(false);
  const [genImgError, setGenImgError] = useState('');

  // Website builder preview state
  const [previewHtml, setPreviewHtml] = useState<string | null>(null);
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [showCode, setShowCode] = useState(false);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  useEffect(() => {
    if (messages.length <= 1) return;
    const firstUser = messages.find((m) => m.role === 'user');
    const title = firstUser ? firstUser.content.slice(0, 36) : 'Creative Session';
    const nextSession: ChatSession = {
      id: activeSessionId,
      title,
      messages,
      updatedAt: new Date().toLocaleDateString(),
    };
    setSessions((prev) => {
      const updated = [nextSession, ...prev.filter((s) => s.id !== activeSessionId)].slice(0, 20);
      try {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
      } catch {}
      return updated;
    });
  }, [messages, activeSessionId]);

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text).catch(() => {});
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const handleFiles = async (files: FileList | null) => {
    if (!files || !files.length) return;
    const added: Attachment[] = [];
    for (const f of Array.from(files).slice(0, 4)) {
      const isImage = f.type.startsWith('image/');
      if (isImage) {
        const dataUrl = await new Promise<string>((resolve) => {
          const r = new FileReader();
          r.onload = () => resolve(String(r.result));
          r.readAsDataURL(f);
        });
        const base64 = dataUrl.split(',')[1] || '';
        added.push({
          id: `att_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          name: f.name,
          size: f.size,
          mimeType: f.type,
          isImage: true,
          previewUrl: dataUrl,
          dataBase64: base64,
        });
      } else {
        const isText = /\.(txt|md|html|css|js|ts|tsx|jsx|json)$/i.test(f.name) || f.type.startsWith('text/');
        if (isText) {
          const textContent = await f.text();
          added.push({
            id: `att_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            name: f.name,
            size: f.size,
            mimeType: f.type || 'text/plain',
            isImage: false,
            textContent,
          });
        } else {
          // PDF / DOCX: send base64 for Gemini multimodal processing
          const dataUrl = await new Promise<string>((resolve) => {
            const r = new FileReader();
            r.onload = () => resolve(String(r.result));
            r.readAsDataURL(f);
          });
          added.push({
            id: `att_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            name: f.name,
            size: f.size,
            mimeType: f.type || 'application/pdf',
            isImage: false,
            dataBase64: dataUrl.split(',')[1] || '',
          });
        }
      }
    }
    setAttachments((prev) => [...prev, ...added].slice(0, 4));
  };

  const sendMessage = async (overrideText?: string) => {
    const text = (overrideText ?? input).trim();
    if ((!text && attachments.length === 0) || loading) return;

    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      content: text || 'Please analyze the attached file(s).',
      attachments: attachments.map((a) => ({
        name: a.name,
        isImage: a.isImage,
        previewUrl: a.previewUrl,
      })),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    if (!overrideText) setInput('');
    const currentAtts = [...attachments];
    setAttachments([]);
    setLoading(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch('/api/ai-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          mode,
          messages: nextMessages.map((m) => ({ role: m.role, content: m.content })),
          attachments: currentAtts.map((a) => ({
            name: a.name,
            mimeType: a.mimeType,
            dataBase64: a.dataBase64,
            textContent: a.textContent,
          })),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg =
          data?.message ||
          'Backend API endpoint is not connected yet. Add GEMINI_API_KEY in Netlify Environment Variables to activate live AI.';
        setMessages((prev) => [
          ...prev,
          {
            id: `err_${Date.now()}`,
            role: 'assistant',
            content: msg,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            error: true,
          },
        ]);
      } else {
        const reply = data.reply || 'No response received.';
        const htmlCode = extractHtmlBlock(reply);
        if (htmlCode) setPreviewHtml(htmlCode);
        setMessages((prev) => [
          ...prev,
          {
            id: `a_${Date.now()}`,
            role: 'assistant',
            content: reply,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ]);
      }
    } catch (err: unknown) {
      if ((err as { name?: string })?.name !== 'AbortError') {
        setMessages((prev) => [
          ...prev,
          {
            id: `err_${Date.now()}`,
            role: 'assistant',
            content:
              'Could not reach /api/ai-chat. Deploy to Netlify with GEMINI_API_KEY set in Site settings → Environment variables (or run `netlify dev` locally).',
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            error: true,
          },
        ]);
      }
    } finally {
      setLoading(false);
      abortRef.current = null;
    }
  };

  const handleGenerateImage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imgPrompt.trim() || genImgLoading) return;
    setGenImgLoading(true);
    setGenImgError('');
    setGenImgUrl(null);
    try {
      const res = await fetch('/api/ai-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: imgPrompt.trim(), aspectRatio }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setGenImgError(
          data?.message ||
            'Image API is not configured. Add GEMINI_API_KEY (with image-generation model access) in Netlify Environment Variables.'
        );
      } else if (data.imageUrl) {
        setGenImgUrl(data.imageUrl);
      }
    } catch {
      setGenImgError('Could not connect to /api/ai-image. Deploy to Netlify with GEMINI_API_KEY configured.');
    } finally {
      setGenImgLoading(false);
    }
  };

  const startNewChat = () => {
    setActiveSessionId(`sess_${Date.now()}`);
    setMessages([WELCOME_MSG]);
    setAttachments([]);
    setShowHistory(false);
  };

  const renderFormattedContent = (msg: ChatMessage) => {
    const parts = msg.content.split(/(```[\s\S]*?```)/g);
    return (
      <div className="space-y-2 text-[13px] leading-relaxed whitespace-pre-wrap break-words">
        {parts.map((part, i) => {
          if (part.startsWith('```') && part.endsWith('```')) {
            const inner = part.slice(3, -3);
            const firstNl = inner.indexOf('\n');
            const lang = firstNl > -1 ? inner.slice(0, firstNl).trim() || 'code' : 'code';
            const code = firstNl > -1 ? inner.slice(firstNl + 1) : inner;
            const cId = `${msg.id}_code_${i}`;
            const ext = lang === 'html' ? 'html' : lang === 'css' ? 'css' : lang === 'python' ? 'py' : lang === 'json' ? 'json' : 'js';
            return (
              <div key={cId} className="rounded-xl overflow-hidden border border-white/15 bg-[#050814]">
                <div className="px-3 py-1.5 bg-white/5 border-b border-white/10 flex items-center justify-between text-[11px] text-zinc-300">
                  <span className="font-mono uppercase">{lang}</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleCopy(cId, code)}
                      className="inline-flex items-center gap-1 hover:text-white"
                    >
                      {copiedId === cId ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                      {copiedId === cId ? 'Copied' : 'Copy'}
                    </button>
                    <button
                      onClick={() => downloadFile(code, `nexvion-snippet.${ext}`)}
                      className="inline-flex items-center gap-1 hover:text-white"
                    >
                      <Download size={12} /> Download
                    </button>
                  </div>
                </div>
                <pre className="p-3 overflow-x-auto text-[11.5px] font-mono text-sky-100">{code}</pre>
              </div>
            );
          }
          return <span key={i}>{part}</span>;
        })}
      </div>
    );
  };

  return (
    <>
      {/* 3D Floating AI Launcher (Bottom-Right) */}
      {(!open || minimized) && (
        <div className="fixed bottom-5 right-5 z-[95] group">
          <div className="pointer-events-none absolute -top-9 right-0 whitespace-nowrap px-3 py-1 rounded-full bg-[#070B19]/95 border border-[#F5B942]/45 text-[10px] font-bold tracking-widest text-white opacity-0 group-hover:opacity-100 translate-y-1 group-hover:translate-y-0 transition shadow-xl">
            NEXVION AI AGENT
          </div>
          <button
            type="button"
            onClick={() => {
              setOpen(true);
              setMinimized(false);
            }}
            className="relative w-16 h-16 sm:w-[70px] sm:h-[70px] rounded-full flex items-center justify-center cursor-pointer transition-transform duration-300 hover:scale-110 nexvion-float-bob"
            aria-label="Open NEXVION AI AGENT"
            title="NEXVION AI AGENT"
          >
            {/* Rotating metallic multi-color light ring */}
            <span
              className="absolute inset-[-3px] rounded-full z-0 nexvion-spin-ring"
              style={{
                background:
                  'conic-gradient(from 0deg, #EF233C, #F5B942, #38BDF8, #2563EB, #EF233C)',
                filter: 'blur(1px)',
              }}
            />
            <span className="absolute inset-[-1px] rounded-full bg-[#070B19]" />
            {/* 3D Avatar Image */}
            <span className="relative z-10 block w-full h-full rounded-full overflow-hidden border-[2.5px] border-[#070B19] bg-[#070B19] shadow-[0_0_22px_rgba(56,189,248,0.45)] leading-none" style={{ clipPath: "circle(50% at 50% 50%)" }}>
              <NexvionBotIcon />
            </span>
            {/* Green Online Status Indicator */}
            <span className="absolute top-0 right-0 z-20 w-4 h-4 rounded-full bg-emerald-400 border-[2.5px] border-[#070B19] shadow-[0_0_10px_#34d399] pointer-events-none" />
          </button>
        </div>
      )}

      {/* Main AI Chat & Creative Studio Panel */}
      {open && !minimized && (
        <div className="fixed bottom-4 right-4 left-4 sm:left-auto z-[96] sm:w-[460px] h-[82vh] max-h-[700px] rounded-[26px] flex flex-col overflow-hidden border border-[#F5B942]/35 shadow-[0_28px_90px_rgba(0,0,0,0.85),0_0_45px_rgba(37,99,235,0.22)] bg-[#070B19]/92 backdrop-blur-2xl text-white">
          {/* Header */}
          <div className="px-4 py-3 border-b border-white/10 bg-gradient-to-r from-[#070B19] via-[#0e152e] to-[#1a0b12] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="relative w-10 h-10 rounded-full p-[1.5px] bg-gradient-to-tr from-[#EF233C] via-[#F5B942] to-[#38BDF8] shrink-0">
                <NexvionBotIcon />
                <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border border-[#070B19]" />
              </div>
              <div className="min-w-0">
                <h3 className="font-display font-bold text-sm leading-tight truncate text-white">
                  NEXVION <span className="text-[#F5B942]">AI AGENT</span>
                </h3>
                <p className="text-[10px] tracking-wider uppercase text-sky-300/85 truncate">
                  Your Smart AI Creative Assistant
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button onClick={startNewChat} className="p-1.5 rounded-lg hover:bg-white/10" title="New Chat">
                <Plus size={15} />
              </button>
              <button onClick={() => setShowHistory((h) => !h)} className="p-1.5 rounded-lg hover:bg-white/10" title="Chat History">
                <History size={15} />
              </button>
              <button onClick={() => setMinimized(true)} className="p-1.5 rounded-lg hover:bg-white/10" title="Minimize">
                <Minus size={15} />
              </button>
              <button onClick={() => setOpen(false)} className="p-1.5 rounded-lg hover:bg-rose-500/30" title="Close">
                <X size={15} />
              </button>
            </div>
          </div>

          {/* Mode Tabs */}
          <div className="px-3 py-2 border-b border-white/10 bg-[#050814]/80 flex gap-1.5">
            {[
              { id: 'chat' as AgentMode, label: 'AI Chat & Code', icon: MessageSquare },
              { id: 'image' as AgentMode, label: 'Image Gen', icon: ImageIcon },
              { id: 'website' as AgentMode, label: 'Site Builder', icon: Globe },
            ].map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  onClick={() => setMode(t.id)}
                  className={`flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 rounded-xl text-[11px] font-semibold transition border ${
                    mode === t.id
                      ? 'bg-gradient-to-r from-[#2563EB]/30 to-[#EF233C]/30 border-[#F5B942]/50 text-white'
                      : 'border-transparent text-zinc-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Icon size={12} /> {t.label}
                </button>
              );
            })}
          </div>

          {/* History Overlay */}
          {showHistory && (
            <div className="p-3 bg-[#050814] border-b border-white/10 max-h-44 overflow-y-auto space-y-1.5">
              <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-zinc-400 px-1">
                <span>Saved Chats ({sessions.length})</span>
                {sessions.length > 0 && (
                  <button
                    onClick={() => {
                      setSessions([]);
                      localStorage.removeItem(HISTORY_KEY);
                    }}
                    className="text-rose-400 hover:underline inline-flex items-center gap-1"
                  >
                    <Trash2 size={10} /> Clear All
                  </button>
                )}
              </div>
              {sessions.length === 0 ? (
                <p className="text-xs text-zinc-500 px-1 py-2">No previous conversations yet.</p>
              ) : (
                sessions.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => {
                      setActiveSessionId(s.id);
                      setMessages(s.messages);
                      setShowHistory(false);
                    }}
                    className="w-full text-left px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 text-xs flex justify-between"
                  >
                    <span className="truncate pr-2">{s.title}</span>
                    <span className="text-[10px] text-zinc-500 shrink-0">{s.updatedAt}</span>
                  </button>
                ))
              )}
            </div>
          )}

          {/* MODE: IMAGE GENERATOR */}
          {mode === 'image' ? (
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              <form onSubmit={handleGenerateImage} className="space-y-3">
                <label className="text-xs font-semibold text-[#F5B942] flex items-center gap-1.5">
                  <Sparkles size={13} /> Describe your logo, poster, or artwork
                </label>
                <textarea
                  rows={3}
                  value={imgPrompt}
                  onChange={(e) => setImgPrompt(e.target.value)}
                  placeholder="e.g., Futuristic crimson and metallic gold gaming logo on dark obsidian background..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0b1024] border border-white/15 text-xs outline-none focus:border-[#38BDF8]"
                />
                <div className="flex items-center gap-2 flex-wrap">
                  {['1:1', '16:9', '9:16', '4:3'].map((ar) => (
                    <button
                      type="button"
                      key={ar}
                      onClick={() => setAspectRatio(ar)}
                      className={`px-3 py-1 rounded-full text-[11px] font-semibold border transition ${
                        aspectRatio === ar ? 'bg-[#2563EB]/40 border-[#38BDF8] text-white' : 'border-white/15 text-zinc-400'
                      }`}
                    >
                      {ar}
                    </button>
                  ))}
                  <button
                    type="submit"
                    disabled={genImgLoading}
                    className="ml-auto px-4 py-2 rounded-full text-xs font-bold bg-gradient-to-r from-[#2563EB] via-[#EF233C] to-[#F5B942] text-white hover:opacity-95 disabled:opacity-50"
                  >
                    {genImgLoading ? 'Generating...' : 'Generate Image'}
                  </button>
                </div>
              </form>

              {genImgError && (
                <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-400/30 text-amber-200 text-xs flex gap-2">
                  <AlertTriangle size={15} className="shrink-0 mt-0.5" />
                  <span>{genImgError}</span>
                </div>
              )}

              {genImgUrl && (
                <div className="space-y-2.5">
                  <img src={genImgUrl} alt="Generated AI artwork" className="w-full rounded-2xl border border-white/15 shadow-lg" />
                  <div className="flex gap-2">
                    <a
                      href={genImgUrl}
                      download="nexvion-ai-art.png"
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold bg-emerald-500/20 border border-emerald-400/40 text-emerald-200"
                    >
                      <Download size={13} /> Download PNG
                    </a>
                    <button
                      onClick={handleGenerateImage}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs border border-white/15 hover:bg-white/10"
                    >
                      <RotateCcw size={13} /> Regenerate
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* MODE: CHAT / WEBSITE BUILDER */
            <>
              {mode === 'website' && previewHtml && (
                <div className="border-b border-white/10 bg-[#040610] p-2.5 space-y-2">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-emerald-300">Sandboxed Live Preview</span>
                    <div className="flex items-center gap-1.5">
                      <button onClick={() => setPreviewDevice('desktop')} className={`p-1 rounded ${previewDevice === 'desktop' ? 'bg-white/15' : ''}`} title="Desktop">
                        <Monitor size={12} />
                      </button>
                      <button onClick={() => setPreviewDevice('mobile')} className={`p-1 rounded ${previewDevice === 'mobile' ? 'bg-white/15' : ''}`} title="Mobile">
                        <Smartphone size={12} />
                      </button>
                      <button onClick={() => setShowCode((c) => !c)} className="p-1 rounded hover:bg-white/10" title="Toggle code">
                        <Code2 size={12} />
                      </button>
                      <button onClick={() => downloadFile(previewHtml, 'index.html', 'text/html')} className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-accent/30 border border-accent2/40 text-[10px]">
                        <Download size={10} /> .html
                      </button>
                    </div>
                  </div>
                  {showCode ? (
                    <pre className="h-44 overflow-auto p-2.5 rounded-xl bg-black text-[10px] font-mono text-sky-100 border border-white/10">{previewHtml}</pre>
                  ) : (
                    <div className="flex justify-center">
                      <iframe
                        srcDoc={previewHtml}
                        title="AI Generated Website Preview"
                        sandbox="allow-scripts"
                        className={`h-44 bg-white rounded-xl border border-white/15 transition-all ${
                          previewDevice === 'mobile' ? 'w-[220px]' : 'w-full'
                        }`}
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {messages.map((m) => (
                  <div key={m.id} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
                    <div
                      className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 ${
                        m.role === 'user'
                          ? 'bg-gradient-to-br from-[#2563EB] to-[#1d4ed8] text-white'
                          : m.error
                          ? 'bg-amber-500/12 border border-amber-400/35 text-amber-100'
                          : 'bg-white/[0.06] border border-white/12 text-zinc-100'
                      }`}
                    >
                      {m.attachments && m.attachments.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mb-2">
                          {m.attachments.map((att, idx) =>
                            att.isImage && att.previewUrl ? (
                              <img key={idx} src={att.previewUrl} alt={att.name} className="w-16 h-16 rounded-lg object-cover border border-white/20" />
                            ) : (
                              <span key={idx} className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-black/30 text-[10px]">
                                <FileText size={11} /> {att.name}
                              </span>
                            )
                          )}
                        </div>
                      )}
                      {renderFormattedContent(m)}
                    </div>
                    <div className="flex items-center gap-2 mt-1 px-1 text-[10px] text-zinc-500">
                      <span>{m.timestamp}</span>
                      {m.role === 'assistant' && m.id !== 'welcome' && (
                        <>
                          <button onClick={() => handleCopy(m.id, m.content)} className="hover:text-white inline-flex items-center gap-0.5">
                            {copiedId === m.id ? <Check size={10} className="text-emerald-400" /> : <Copy size={10} />}
                          </button>
                          <button
                            onClick={() => {
                              const lastUser = [...messages].reverse().find((x) => x.role === 'user');
                              if (lastUser) sendMessage(lastUser.content);
                            }}
                            className="hover:text-white"
                            title="Regenerate"
                          >
                            <RotateCcw size={10} />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
                {loading && (
                  <div className="flex items-center gap-2 text-xs text-sky-300 px-3 py-2 rounded-2xl bg-white/5 border border-white/10 w-fit">
                    <span className="w-2 h-2 rounded-full bg-sky-400 animate-ping" />
                    Thinking...
                  </div>
                )}
                <div ref={endRef} />
              </div>

              {/* Attachments Preview */}
              {attachments.length > 0 && (
                <div className="px-3 py-2 border-t border-white/10 bg-[#050814]/80 flex flex-wrap gap-2">
                  {attachments.map((a) => (
                    <div key={a.id} className="relative flex items-center gap-1.5 px-2 py-1 rounded-lg bg-white/10 text-[10px]">
                      {a.isImage && a.previewUrl ? (
                        <img src={a.previewUrl} alt={a.name} className="w-6 h-6 rounded object-cover" />
                      ) : (
                        <FileText size={12} className="text-[#F5B942]" />
                      )}
                      <span className="max-w-[90px] truncate">{a.name}</span>
                      <button
                        onClick={() => setAttachments((prev) => prev.filter((x) => x.id !== a.id))}
                        className="text-rose-400 hover:text-rose-300 ml-0.5"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Composer */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sendMessage();
                }}
                className="p-3 border-t border-white/10 bg-[#050814]/90 flex items-center gap-2"
              >
                <input
                  ref={fileRef}
                  type="file"
                  multiple
                  accept="image/*,.pdf,.txt,.docx,.html,.css,.js,.ts,.json"
                  className="hidden"
                  onChange={(e) => handleFiles(e.target.files)}
                />
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="p-2.5 rounded-xl bg-white/5 border border-white/15 hover:border-[#38BDF8] text-zinc-300 hover:text-white transition"
                  title="Attach image or document"
                >
                  <Paperclip size={15} />
                </button>
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={
                    mode === 'website'
                      ? 'Describe the website you want to build...'
                      : 'Ask in Bangla or English...'
                  }
                  className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#0b1024] border border-white/15 text-xs outline-none focus:border-[#38BDF8]"
                />
                {loading ? (
                  <button
                    type="button"
                    onClick={() => abortRef.current?.abort()}
                    className="p-2.5 rounded-xl bg-rose-500/30 border border-rose-400/50 text-white"
                    title="Stop generation"
                  >
                    <Square size={15} />
                  </button>
                ) : (
                  <button
                    type="submit"
                    className="p-2.5 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#EF233C] text-white hover:opacity-95 transition"
                    title="Send"
                  >
                    <Send size={15} />
                  </button>
                )}
              </form>
            </>
          )}
        </div>
      )}
    </>
  );
};
