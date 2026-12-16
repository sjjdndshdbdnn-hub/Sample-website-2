import React, { useEffect, useRef, useState } from 'react';
import {
  Bot,
  CheckCircle2,
  FileText,
  MessageCircle,
  MessageSquare,
  Send,
  X,
} from 'lucide-react';
import type { ContactSettings, ServiceItem } from '../types';

interface ChatMessage {
  id: string;
  role: 'assistant' | 'user';
  text: string;
}

interface StructuraChatbotProps {
  services: ServiceItem[];
  settings: ContactSettings;
  onJumpToQuote: () => void;
}

const SUGGESTED_QUESTIONS = [
  'What structural engineering services do you offer?',
  'Do you provide RCC design?',
  'Can you inspect an existing building?',
  'Do you provide foundation design?',
  'How can I request a quotation?',
];

export function StructuraChatbot({
  services,
  settings,
  onJumpToQuote,
}: StructuraChatbotProps) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<'live' | 'demo' | 'checking'>('checking');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Welcome to STRUCTURA ENGINEERING. I am Structura AI Assistant. Ask me about RCC design, steel structures, foundation engineering, or building inspections—or submit a quotation request right inside this chat.',
    },
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);

  // Embedded Quick Quote Collector inside Chat
  const [quoteDrawerOpen, setQuoteDrawerOpen] = useState(false);
  const [leadName, setLeadName] = useState('');
  const [leadPhone, setLeadPhone] = useState('');
  const [leadEmail, setLeadEmail] = useState('');
  const [leadLocation, setLeadLocation] = useState('');
  const [leadService, setLeadService] = useState(
    services[0]?.title || 'Structural Design & Analysis',
  );
  const [leadRequirements, setLeadRequirements] = useState('');
  const [submittingLead, setSubmittingLead] = useState(false);
  const [leadError, setLeadError] = useState<string | null>(null);

  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    fetch('/api/chat/status')
      .then((res) => res.json())
      .then((data) => {
        setMode(data.mode === 'live' ? 'live' : 'demo');
      })
      .catch(() => setMode('demo'));
  }, []);

  useEffect(() => {
    if (services.length > 0 && !leadService) {
      setLeadService(services[0].title);
    }
  }, [services, leadService]);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, quoteDrawerOpen, open]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || sending) return;

    setChatError(null);
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setSending(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: messages.slice(-8).map((m) => ({ role: m.role, text: m.text })),
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Unable to reach assistant.');
      }

      if (data.mode === 'live' || data.mode === 'demo') {
        setMode(data.mode);
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          role: 'assistant',
          text: data.reply,
        },
      ]);
    } catch (err: unknown) {
      setChatError(err instanceof Error ? err.message : 'Unable to send message.');
    } finally {
      setSending(false);
    }
  };

  const handleSubmitChatQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    setLeadError(null);

    if (leadName.trim().length < 2) {
      setLeadError('Please enter your full name.');
      return;
    }
    if (!/^[+\d\s().-]{7,30}$/.test(leadPhone.trim())) {
      setLeadError('Please enter a valid phone number.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(leadEmail.trim())) {
      setLeadError('Please enter a valid email address.');
      return;
    }
    if (leadRequirements.trim().length < 10) {
      setLeadError('Please describe your project requirements (at least 10 chars).');
      return;
    }

    setSubmittingLead(true);
    try {
      const response = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: leadName.trim(),
          phone: leadPhone.trim(),
          email: leadEmail.trim(),
          projectType: 'Consultation Request via Assistant',
          projectLocation: leadLocation.trim() || 'Specified in requirements',
          requiredService: leadService,
          projectBudget: '',
          projectDescription: leadRequirements.trim(),
          source: 'ai_assistant',
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to submit quotation request.');
      }

      setQuoteDrawerOpen(false);
      setLeadName('');
      setLeadPhone('');
      setLeadEmail('');
      setLeadLocation('');
      setLeadRequirements('');

      setMessages((prev) => [
        ...prev,
        {
          id: `quote-confirm-${Date.now()}`,
          role: 'assistant',
          text: `Quotation request submitted (Reference ${data.enquiry.referenceCode}). Our engineering team can review your enquiry for ${data.enquiry.requiredService} in the Admin Dashboard and follow up shortly.`,
        },
      ]);
    } catch (err: unknown) {
      setLeadError(err instanceof Error ? err.message : 'Submission error.');
    } finally {
      setSubmittingLead(false);
    }
  };

  const whatsappHref = `https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(
    'Hello STRUCTURA ENGINEERING, I was chatting with Structura AI Assistant and would like to discuss my project.',
  )}`;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end">
      {/* Floating Chat Window */}
      {open && (
        <div
          role="dialog"
          aria-label="Structura AI Assistant"
          className="mb-3 w-[calc(100vw-2.5rem)] sm:w-[410px] h-[560px] max-h-[82vh] bg-white border border-slate-200 rounded-2xl shadow-2xl flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="bg-[#081124] text-white px-5 py-4 flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-[#FF5A1F] flex items-center justify-center shrink-0">
                <Bot className="w-5 h-5 text-white" />
              </div>
              <div className="min-w-0">
                <h3 className="font-display text-sm font-bold truncate">
                  Structura AI Assistant
                </h3>
                <p className="text-[11px] text-slate-300 truncate">
                  {mode === 'live'
                    ? 'Live Gemini AI · Engineering Advisor'
                    : mode === 'demo'
                      ? 'Demo Mode · Local Assistant (No Live Key)'
                      : 'Connecting Assistant...'}
                </p>
              </div>
            </div>

            <button
              type="button"
              aria-label="Close chat assistant"
              onClick={() => setOpen(false)}
              className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Quick Action Strip (Quote + WhatsApp + Contact) */}
          <div className="px-4 py-2.5 bg-[#F4F6F9] border-b border-slate-200 flex items-center justify-between gap-2 shrink-0 text-xs">
            <button
              type="button"
              onClick={() => setQuoteDrawerOpen((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                quoteDrawerOpen
                  ? 'bg-[#081124] text-white'
                  : 'bg-white border border-slate-200 text-[#081124] hover:border-[#FF5A1F]'
              }`}
            >
              <FileText className="w-3.5 h-3.5 text-[#FF5A1F]" />
              <span>{quoteDrawerOpen ? 'Back to Chat' : 'Submit Quote'}</span>
            </button>

            <div className="flex items-center gap-2">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg font-medium text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 whitespace-nowrap"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onJumpToQuote();
                }}
                className="px-2.5 py-1.5 rounded-lg font-medium text-slate-600 hover:text-[#081124] hover:bg-white cursor-pointer whitespace-nowrap"
              >
                Contact
              </button>
            </div>
          </div>

          {/* Body: Either Quote Form Inside Chat OR Message Stream */}
          {quoteDrawerOpen ? (
            <form
              onSubmit={handleSubmitChatQuote}
              className="flex-1 overflow-y-auto p-4 space-y-3 bg-white"
            >
              <p className="text-xs text-slate-600 leading-relaxed">
                Provide your contact details and project requirements to submit an official
                quotation request directly from Structura AI Assistant.
              </p>

              {leadError && (
                <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                  {leadError}
                </div>
              )}

              <div>
                <label className="block text-[11px] font-semibold text-[#081124] mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={leadName}
                  onChange={(e) => setLeadName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full px-3 py-2 text-xs bg-[#F8FAFC] border border-slate-200 rounded-lg focus:outline-none focus:border-[#081124]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-[#081124] mb-1">
                    Phone *
                  </label>
                  <input
                    type="tel"
                    required
                    value={leadPhone}
                    onChange={(e) => setLeadPhone(e.target.value)}
                    placeholder="+1 555 019 4800"
                    className="w-full px-3 py-2 text-xs bg-[#F8FAFC] border border-slate-200 rounded-lg focus:outline-none focus:border-[#081124]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#081124] mb-1">
                    Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={leadEmail}
                    onChange={(e) => setLeadEmail(e.target.value)}
                    placeholder="you@email.com"
                    className="w-full px-3 py-2 text-xs bg-[#F8FAFC] border border-slate-200 rounded-lg focus:outline-none focus:border-[#081124]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#081124] mb-1">
                  Project Location
                </label>
                <input
                  type="text"
                  value={leadLocation}
                  onChange={(e) => setLeadLocation(e.target.value)}
                  placeholder="City / Region"
                  className="w-full px-3 py-2 text-xs bg-[#F8FAFC] border border-slate-200 rounded-lg focus:outline-none focus:border-[#081124]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#081124] mb-1">
                  Required Service
                </label>
                <select
                  value={leadService}
                  onChange={(e) => setLeadService(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#F8FAFC] border border-slate-200 rounded-lg focus:outline-none focus:border-[#081124]"
                >
                  {services.map((s) => (
                    <option key={s.id} value={s.title}>
                      {s.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#081124] mb-1">
                  Project Requirements *
                </label>
                <textarea
                  rows={3}
                  required
                  value={leadRequirements}
                  onChange={(e) => setLeadRequirements(e.target.value)}
                  placeholder="Storeys, approximate area, RCC/steel framing, or inspection scope..."
                  className="w-full px-3 py-2 text-xs bg-[#F8FAFC] border border-slate-200 rounded-lg focus:outline-none focus:border-[#081124]"
                />
              </div>

              <button
                type="submit"
                disabled={submittingLead}
                className="w-full py-2.5 text-xs font-semibold text-white bg-[#FF5A1F] hover:bg-[#e54b12] rounded-lg transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{submittingLead ? 'Sending Request...' : 'Send Quotation Request'}</span>
              </button>
            </form>
          ) : (
            <>
              <div ref={listRef} className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-[#F8FAFC]">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs sm:text-[13px] leading-relaxed whitespace-pre-line ${
                        msg.role === 'user'
                          ? 'bg-[#081124] text-white rounded-br-sm'
                          : 'bg-white text-slate-700 border border-slate-200 rounded-bl-sm'
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                ))}

                {sending && (
                  <div className="flex justify-start">
                    <div className="bg-white border border-slate-200 rounded-2xl rounded-bl-sm px-4 py-3 text-xs text-slate-500">
                      Thinking...
                    </div>
                  </div>
                )}

                {chatError && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                    {chatError}
                  </div>
                )}

                {/* Suggested Questions */}
                {messages.length <= 2 && (
                  <div className="pt-2 space-y-1.5">
                    <p className="text-[11px] font-medium text-slate-500">
                      Suggested questions
                    </p>
                    <div className="flex flex-col gap-1.5">
                      {SUGGESTED_QUESTIONS.map((q) => (
                        <button
                          key={q}
                          type="button"
                          onClick={() => sendMessage(q)}
                          className="text-left text-xs px-3 py-2 rounded-xl bg-white hover:bg-[#081124] hover:text-white text-[#081124] border border-slate-200 transition-colors cursor-pointer"
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Chat Input */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sendMessage(input);
                }}
                className="p-3 bg-white border-t border-slate-200 flex items-center gap-2 shrink-0"
              >
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask about RCC, steel, foundations..."
                  className="flex-1 px-3.5 py-2.5 text-xs sm:text-sm bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#081124]"
                />
                <button
                  type="submit"
                  aria-label="Send message"
                  disabled={sending || !input.trim()}
                  className="w-10 h-10 rounded-xl bg-[#FF5A1F] hover:bg-[#e54b12] disabled:opacity-50 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </>
          )}
        </div>
      )}

      {/* Floating Trigger Button */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? 'Minimize Structura AI Assistant' : 'Open Structura AI Assistant'}
        className="inline-flex items-center gap-2.5 px-4 py-3.5 rounded-2xl bg-[#081124] hover:bg-[#122240] text-white border border-white/15 shadow-xl transition-transform duration-200 hover:-translate-y-0.5 cursor-pointer"
      >
        <span className="w-8 h-8 rounded-xl bg-[#FF5A1F] flex items-center justify-center shrink-0">
          <MessageSquare className="w-4 h-4 text-white" />
        </span>
        <span className="font-display text-xs sm:text-sm font-semibold whitespace-nowrap">
          Structura AI Assistant
        </span>
      </button>
    </div>
  );
}
