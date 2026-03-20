'use client';

import { useState, useRef, useEffect } from 'react';

function renderMd(text) {
  return text
    .replace(/```(\w+)?\n([\s\S]*?)```/g, '<pre><code>$2</code></pre>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/^### (.+)$/gm, '<h3>$1</h3>')
    .replace(/^## (.+)$/gm, '<h2>$1</h2>')
    .replace(/^# (.+)$/gm, '<h1>$1</h1>')
    .replace(/^- (.+)$/gm, '<li>$1</li>')
    .replace(/(<li>.*<\/li>)/gs, '<ul>$1</ul>')
    .replace(/\n\n/g, '<br/><br/>')
    .replace(/\n/g, '<br/>');
}

const QUICK = [
  'How do I rescue a stuck wallet on Mantle?',
  'What are common token approval risks?',
  'How do I revoke token approvals?',
  'Why did my transaction fail?',
  'Is this contract safe to interact with?',
  'How much MNT do I need for gas?',
];

export default function ChatPage() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const send = async (text) => {
    const msg = text || input.trim();
    if (!msg) return;
    const next = [...messages, { role: 'user', content: msg }];
    setMessages(next);
    setInput('');
    setLoading(true);
    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: next }),
      });
      const json = await res.json();
      if (json.success) setMessages([...next, { role: 'assistant', content: json.result }]);
    } catch {
      setMessages([...next, { role: 'assistant', content: 'Sorry, something went wrong. Please try again.' }]);
    }
    setLoading(false);
  };

  return (
    <div className="max-w-3xl mx-auto px-6 py-8 flex flex-col h-[calc(100vh-5rem)]">
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-white">AI Security Chat</h1>
        <p className="text-gray-500 text-sm">Ask anything about Mantle wallet security</p>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-4 pb-4">
        {messages.length === 0 && (
          <div className="text-center py-12">
            <div className="text-4xl mb-4 opacity-20">🛡️</div>
            <h3 className="text-white font-semibold mb-2">Guardian AI Assistant</h3>
            <p className="text-gray-500 text-sm mb-6">Ask about wallet security, transaction debugging, or Mantle Network.</p>
            <div className="flex flex-wrap justify-center gap-2 max-w-lg mx-auto">
              {QUICK.map((q) => (
                <button key={q} onClick={() => send(q)} className="text-xs px-3 py-2 bg-surface-card border border-surface-border rounded-xl text-gray-400 hover:text-brand hover:border-brand/30 transition-all">
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] px-4 py-3 ${
              msg.role === 'user'
                ? 'bg-brand/10 border border-brand/20 rounded-2xl rounded-tr-sm'
                : 'bg-surface-card border border-surface-border rounded-2xl rounded-tl-sm'
            }`}>
              {msg.role === 'assistant' ? (
                <div className="md-content text-sm leading-relaxed" dangerouslySetInnerHTML={{ __html: renderMd(msg.content) }} />
              ) : (
                <p className="text-sm text-white">{msg.content}</p>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="bg-surface-card border border-surface-border rounded-2xl rounded-tl-sm px-4 py-3">
              <div className="flex gap-1.5">
                <div className="w-2 h-2 rounded-full bg-brand/40 animate-bounce" />
                <div className="w-2 h-2 rounded-full bg-brand/40 animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-2 h-2 rounded-full bg-brand/40 animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Input */}
      <div className="border-t border-surface-border pt-4">
        <div className="flex gap-3">
          <textarea
            className="textarea-field flex-1 min-h-[48px] max-h-[120px]"
            rows={1}
            placeholder="Ask about wallet security, rescue, or Mantle..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }}
          />
          <button onClick={() => send()} disabled={loading || !input.trim()} className="btn-brand self-end disabled:opacity-40">
            Send
          </button>
        </div>
        <p className="text-[10px] text-gray-600 mt-2">Powered by OpenAI on Mantle Network</p>
      </div>
    </div>
  );
}
