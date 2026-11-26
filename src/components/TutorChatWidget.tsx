import {useEffect, useRef, useState, type FormEvent} from 'react';
import {
  MessageCircle,
  RotateCcw,
  Send,
  X,
  AlertCircle,
  GraduationCap,
} from 'lucide-react';
import type {BranchingForm, LessonTopic} from '../types/algorithm';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

interface TutorChatWidgetProps {
  lesson: LessonTopic;
  branchingForm: BranchingForm;
  onOpenPractice?: () => void;
}

type TutorPersona = 'robot' | 'girl';

const PERSONA_META: Record<
  TutorPersona,
  {
    name: string;
    launcherLabel: string;
    avatarSrc: string;
    alt: string;
    greeting: string;
  }
> = {
  robot: {
    name: 'AI Робот',
    launcherLabel: 'Робот багшаас асуух',
    avatarSrc: '/assets/aistudio/tutor_robot_avatar.png',
    alt: 'Хичээл зааж буй AI Робот багш',
    greeting:
      'Сайн уу! Би алгоритм зааж буй AI Робот багш байна. Шугаман болон салаалсан алгоритмын талаар асуух зүйл байвал бичээрэй, эсвэл доорх товчоор нэмэлт бодлого авч бодоорой!',
  },
  girl: {
    name: 'Багш охин',
    launcherLabel: 'Багш охиноос асуух',
    avatarSrc: '/src/assets/images/tutor_girl_front_1795511724877.jpg',
    alt: 'Хичээл зааж буй багш охин',
    greeting:
      'Сайн уу! Би алгоритм зааж буй багш охин байна. Шугаман болон салаалсан алгоритмын талаар ойлгохгүй зүйл байвал надаас асуугаарай, эсвэл доорх товчоор нэмэлт бодлого авч бодоорой!',
  },
};

function makeWelcomeMessage(persona: TutorPersona): ChatMessage {
  return {
    id: 'welcome',
    role: 'assistant',
    text: PERSONA_META[persona].greeting,
  };
}

function renderFormattedText(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-slate-900">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

function TutorAvatar({
  persona,
  size = 'md',
}: {
  persona: TutorPersona;
  size?: 'sm' | 'md' | 'lg';
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const meta = PERSONA_META[persona];
  const imgFailed = failedSrc === meta.avatarSrc;

  const sizeClass =
    size === 'sm'
      ? 'w-7 h-7'
      : size === 'lg'
        ? 'w-10 h-10'
        : 'w-8 h-8';

  if (imgFailed) {
    return (
      <div
        className={`${sizeClass} rounded-full bg-sky-100 border border-sky-200 flex items-center justify-center text-sky-700 shrink-0`}
        aria-hidden="true"
      >
        <GraduationCap className="w-4 h-4" />
      </div>
    );
  }

  return (
    <img
      src={meta.avatarSrc}
      alt={meta.alt}
      referrerPolicy="no-referrer"
      onError={() => setFailedSrc(meta.avatarSrc)}
      className={`${sizeClass} rounded-full object-cover object-top border border-slate-200 bg-slate-100 shrink-0`}
    />
  );
}

export function TutorChatWidget({
  lesson,
  branchingForm,
  onOpenPractice,
}: TutorChatWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [persona, setPersona] = useState<TutorPersona>('robot');
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    makeWelcomeMessage('robot'),
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastFailedMessages, setLastFailedMessages] = useState<ChatMessage[] | null>(
    null,
  );

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [isOpen, messages, isLoading, errorMsg]);

  useEffect(() => {
    if (isOpen) {
      const id = window.setTimeout(() => inputRef.current?.focus(), 120);
      return () => window.clearTimeout(id);
    }
  }, [isOpen]);

  const sendConversation = async (nextMessages: ChatMessage[]) => {
    setIsLoading(true);
    setErrorMsg(null);
    setLastFailedMessages(null);

    const apiMessages = nextMessages
      .filter((m) => m.id !== 'welcome')
      .map((m) => ({role: m.role, text: m.text}));

    try {
      const res = await fetch('/api/tutor', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          messages: apiMessages,
          topic: lesson,
          branchingForm,
          persona,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        reply?: string;
        error?: string;
      };

      if (!res.ok || !data.reply) {
        throw new Error(
          data.error || 'Багш охинтой холбогдоход алдаа гарлаа.',
        );
      }

      const replyMsg: ChatMessage = {
        id: `tutor-${Date.now()}`,
        role: 'assistant',
        text: data.reply,
      };
      setMessages((prev) => [...prev, replyMsg]);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Холболтын алдаа гарлаа. Дахин оролдоно уу.';
      setErrorMsg(message);
      setLastFailedMessages(nextMessages);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendText = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isLoading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput('');
    await sendConversation(nextMessages);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void handleSendText(input);
  };

  const handleSwitchPersona = (nextPersona: TutorPersona) => {
    if (nextPersona === persona || isLoading) return;
    setPersona(nextPersona);
    setMessages((prev) =>
      prev.map((m) =>
        m.id === 'welcome' ? makeWelcomeMessage(nextPersona) : m,
      ),
    );
  };

  const handleResetChat = () => {
    if (isLoading) return;
    setMessages([makeWelcomeMessage(persona)]);
    setErrorMsg(null);
    setLastFailedMessages(null);
  };

  const handleRetry = () => {
    if (!lastFailedMessages || isLoading) return;
    void sendConversation(lastFailedMessages);
  };

  const currentLessonLabel =
    lesson === 'linear'
      ? 'Шугаман алгоритм'
      : lesson === 'branching'
        ? 'Салаалсан алгоритм'
        : 'Давталттай алгоритм';

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 flex flex-col items-end">
      {isOpen && (
        <section
          aria-label="Багш охины туслах чат"
          className="mb-3 w-[min(calc(100vw-2rem),400px)] h-[min(calc(100vh-6rem),540px)] flex flex-col rounded-2xl bg-white border border-slate-200 shadow-xl overflow-hidden"
        >
          {/* Chat Header */}
          <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <TutorAvatar persona={persona} size="lg" />
              <div className="min-w-0">
                <h2 className="text-sm font-semibold text-slate-900 truncate">
                  {PERSONA_META[persona].name}
                </h2>
                <p className="text-xs text-slate-500 truncate">
                  {currentLessonLabel} · Бодлого
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <div
                className="flex items-center p-0.5 bg-slate-200/80 rounded-lg mr-0.5"
                role="group"
                aria-label="Чат ботын дүр сонгох"
              >
                <button
                  type="button"
                  onClick={() => handleSwitchPersona('robot')}
                  className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    persona === 'robot'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Робот
                </button>
                <button
                  type="button"
                  onClick={() => handleSwitchPersona('girl')}
                  className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    persona === 'girl'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Охин
                </button>
              </div>
              <button
                type="button"
                onClick={handleResetChat}
                disabled={isLoading}
                title="Яриаг шинээр эхлүүлэх"
                aria-label="Яриаг шинээр эхлүүлэх"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 transition-colors disabled:opacity-40 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                title="Хаах"
                aria-label="Чат хаах"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Interactive Practice Prompt Shortcuts */}
          <div className="px-3 py-2 bg-white border-b border-slate-100 flex items-center gap-1.5 overflow-x-auto shrink-0">
            <button
              type="button"
              disabled={isLoading}
              onClick={() =>
                void handleSendText(
                  'Надад шугаман алгоритмын нэг сонирхолтой нэмэлт бодлого өгөөч. Би бодоод хариуг нь хэлмээр байна.',
                )
              }
              className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-sky-50 text-sky-700 hover:bg-sky-100 border border-sky-200/80 transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 cursor-pointer"
            >
              Шугаман бодлого
            </button>
            <button
              type="button"
              disabled={isLoading}
              onClick={() =>
                void handleSendText(
                  'Надад салаалсан алгоритмын (гүйцэт эсвэл гүйцэт бус салаалалттай) нэг нэмэлт бодлого өгөөч.',
                )
              }
              className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200/80 transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 cursor-pointer"
            >
              Салаалсан бодлого
            </button>
            <button
              type="button"
              disabled={isLoading}
              onClick={() =>
                void handleSendText(
                  'Гүйцэт салаалалт болон гүйцэт бус салаалалт хоёрын ялгааг товчхон тайлбарлаж өгөөч.',
                )
              }
              className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200 transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 cursor-pointer"
            >
              Гүйцэт vs Гүйцэт бус
            </button>
            {onOpenPractice && (
              <button
                type="button"
                onClick={() => {
                  onOpenPractice();
                  setIsOpen(false);
                }}
                className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-sky-600 text-white hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Хичээл дээр дадлага хийх
              </button>
            )}
          </div>

          {/* Messages List */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto px-4 py-3 flex flex-col gap-3 bg-[#F8FAFC]"
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex items-end gap-2 ${
                  msg.role === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                {msg.role === 'assistant' && <TutorAvatar persona={persona} size="sm" />}
                <div
                  className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                    msg.role === 'user'
                      ? 'bg-sky-600 text-white rounded-br-sm'
                      : 'bg-white border border-slate-200 text-slate-800 rounded-bl-sm'
                  }`}
                >
                  {msg.role === 'assistant'
                    ? renderFormattedText(msg.text)
                    : msg.text}
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex items-end gap-2 justify-start">
                <TutorAvatar persona={persona} size="sm" />
                <div className="rounded-2xl rounded-bl-sm bg-white border border-slate-200 px-3.5 py-2.5 text-xs font-medium text-slate-500">
                  Бодож байна...
                </div>
              </div>
            )}

            {errorMsg && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-800 flex flex-col gap-2">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
                {lastFailedMessages && (
                  <button
                    type="button"
                    onClick={handleRetry}
                    className="self-start px-2.5 py-1 rounded-md bg-white border border-rose-300 text-rose-700 font-medium hover:bg-rose-100 transition-colors cursor-pointer"
                  >
                    Дахин оролдох
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={handleSubmit}
            className="p-3 bg-white border-t border-slate-200 flex items-center gap-2 shrink-0"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={isLoading}
              placeholder="Асуулт эсвэл хариугаа бичнэ үү..."
              className="flex-1 min-w-0 h-10 px-3 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-500 focus:bg-white transition-colors"
            />
            <button
              type="submit"
              disabled={isLoading || input.trim().length === 0}
              aria-label="Илгээх"
              className="w-10 h-10 rounded-lg bg-sky-600 hover:bg-sky-700 text-white flex items-center justify-center transition-colors disabled:opacity-40 disabled:cursor-not-allowed shrink-0 cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </section>
      )}

      {/* Compact Bottom-Right Launcher Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-label={
          isOpen ? 'Чатыг хаах' : PERSONA_META[persona].launcherLabel
        }
        className="h-12 pl-1.5 pr-4 rounded-full bg-white hover:bg-slate-50 text-slate-900 border border-slate-200 shadow-lg flex items-center gap-2.5 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
      >
        <TutorAvatar persona={persona} size="md" />
        <span className="text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0">
          {isOpen ? 'Чат хураах' : PERSONA_META[persona].launcherLabel}
        </span>
        <MessageCircle className="w-4 h-4 text-sky-600 shrink-0" />
      </button>
    </div>
  );
}
