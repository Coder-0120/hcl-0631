import { useRef, useState } from 'react';
import { Bot, Send, Sparkles, UserRound, RotateCcw, ShieldCheck, Database, LoaderCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '../api/services.js';
import { getErrorMessage } from '../api/http.js';

const suggestions = [
  'How many students are enrolled in each department?',
  'Which students have attendance below 75%?',
  'Show the attendance percentage of CSE students.',
  'What is the average result of each department?',
];

export default function AssistantPage() {
  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);

  async function sendMessage(value = question) {
    const text = value.trim();
    if (!text || loading) return;
    setMessages((current) => [...current, { role: 'user', content: text }]);
    setQuestion('');
    setLoading(true);
    try {
      const response = await api.assistant.chat(text);
      setMessages((current) => [...current, { role: 'assistant', content: response.answer, sources: response.sources || [] }]);
      requestAnimationFrame(() => endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }));
    } catch (error) {
      const message = getErrorMessage(error);
      setMessages((current) => [...current, { role: 'assistant', content: `I couldn't complete that request. ${message}` }]);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }

  function resetChat() { setMessages([]); setQuestion(''); }

  return <div className="assistant-page">
    <div className="page-heading assistant-heading">
      <div><span className="eyebrow">INTELLIGENCE & ANALYTICS</span><h1>College AI Assistant</h1><p>Ask questions about attendance, enrollment and academic performance using live ERP data.</p></div>
      <button className="button button-outline" onClick={resetChat} disabled={!messages.length || loading}><RotateCcw size={15} /> New chat</button>
    </div>

    <div className="assistant-security"><ShieldCheck size={17} /><span>Admin workspace · Your questions are processed using your authenticated access. Conversations are not saved.</span></div>

    <section className="assistant-shell">
      <div className="assistant-chat-top"><div className="assistant-avatar"><Bot size={20} /></div><div><strong>CollegeERP Assistant</strong><span><i /> Connected to ERP analytics</span></div><span className="assistant-ai-label"><Sparkles size={13} /> GEMINI AI</span></div>

      <div className="assistant-messages">
        {!messages.length && <div className="assistant-welcome"><div className="assistant-welcome-icon"><Sparkles size={25} /></div><h2>What would you like to know?</h2><p>Ask a question in natural language. I'll retrieve relevant records from your CollegeERP database and explain the results.</p><div className="assistant-suggestions">{suggestions.map((item) => <button key={item} onClick={() => sendMessage(item)} disabled={loading}>{item}<span>↗</span></button>)}</div></div>}
        {messages.map((message, index) => <div className={`assistant-message assistant-message-${message.role}`} key={`${index}-${message.role}`}><div className="assistant-message-avatar">{message.role === 'user' ? <UserRound size={16} /> : <Bot size={17} />}</div><div className="assistant-message-body"><span className="assistant-message-author">{message.role === 'user' ? 'You' : 'CollegeERP Assistant'}</span><div className="assistant-message-content">{message.content}</div>{message.sources?.length > 0 && <div className="assistant-sources"><Database size={12} /> Data sources: {message.sources.join(', ')}</div>}</div></div>)}
        {loading && <div className="assistant-message assistant-message-assistant"><div className="assistant-message-avatar"><Bot size={17} /></div><div className="assistant-message-body"><span className="assistant-message-author">CollegeERP Assistant</span><div className="assistant-typing"><LoaderCircle size={15} /> Understanding question and retrieving ERP data…</div></div></div>}
        <div ref={endRef} />
      </div>

      <form className="assistant-composer" onSubmit={(event) => { event.preventDefault(); sendMessage(); }}><textarea value={question} onChange={(event) => setQuestion(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); sendMessage(); } }} placeholder="Ask about students, attendance, results…" rows={2} maxLength={1000} disabled={loading} /><button type="submit" disabled={!question.trim() || loading} aria-label="Send message"><Send size={17} /></button><span>Enter to send · Shift + Enter for a new line</span></form>
    </section>
    <p className="assistant-disclaimer">AI-generated summaries are grounded in retrieved database results. Verify important academic decisions against official ERP records.</p>
  </div>;
}
