'use client';

import React, { useEffect, useState, useRef, use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  PhoneOff,
  ShieldAlert,
  Sparkles,
  Send,
  MessageSquare,
  BookOpen,
  Volume2,
  CheckCircle2,
  AlertTriangle,
  Star,
  Plus,
  Trash2,
  FileText,
  UserCheck,
  Languages,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { ModerationService } from '@/services/moderation.service';
import { ReportComplaintModal } from '@/components/shared/ReportComplaintModal';
import { SessionMessage, ExtractedVocabularyItem, SessionRequest, normalizePreferredMedium } from '@/types/database.types';

interface PageProps {
  params: Promise<{ id: string }>;
}

function LiveSessionRoomInner({ params }: PageProps) {
  const router = useRouter();
  const resolvedParams = use(params);
  const sessionId = resolvedParams.id;

  const { user, profile } = useAuth();
  const { t, getLanguageConfig } = useLanguage();
  const supabase = createClient();

  // Session metadata
  const [sessionData, setSessionData] = useState<SessionRequest | null>(null);
  const [isTeacher, setIsTeacher] = useState(false);
  const [loading, setLoading] = useState(true);

  // Audio / Video states
  const [isMicOn, setIsMicOn] = useState(true);
  const [myVideoConsent, setMyVideoConsent] = useState(false);
  const [remoteVideoConsent, setRemoteVideoConsent] = useState(false);
  const [livekitConnected, setLivekitConnected] = useState(false);

  // STT Transcription
  const [isTranscribing, setIsTranscribing] = useState(false);
  const recognitionRef = useRef<any>(null);

  // Chat & Transcripts
  const [messages, setMessages] = useState<SessionMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [moderationWarning, setModerationWarning] = useState<string | null>(null);

  // Phonetic tag popup
  const [showPhoneticDialog, setShowPhoneticDialog] = useState(false);
  const [phoneticNative, setPhoneticNative] = useState('');
  const [phoneticTrans, setPhoneticTrans] = useState('');
  const [phoneticMeaning, setPhoneticMeaning] = useState('');
  const [phoneticSlang, setPhoneticSlang] = useState('');

  // Presentation & Notes Board
  const [activeBoardTab, setActiveBoardTab] = useState<'chat' | 'notes'>('chat');
  const [sharedNotes, setSharedNotes] = useState(
    '### Conversation Blueprint Notes:\n- Greeting practice with local warmth\n- Market ordering phrases\n- Polite refusal phrases\n'
  );

  // End Session modal
  const [showEndSessionModal, setShowEndSessionModal] = useState(false);
  const [sessionRating, setSessionRating] = useState(5);
  const [teacherSummary, setTeacherSummary] = useState('');
  const [extractedVocab, setExtractedVocab] = useState<ExtractedVocabularyItem[]>([
    {
      phrase: 'బాగున్నారా?',
      phonetic: 'Baagunnara?',
      meaning: 'How are you?',
      nuance: 'Casual and polite greeting',
    },
    {
      phrase: 'ఎంత అవుతుంది?',
      phonetic: 'Entha avuthundi?',
      meaning: 'How much does this cost?',
      nuance: 'Essential market bargaining phrase',
    },
  ]);

  // Safety Complaint Modal
  const [showReportModal, setShowReportModal] = useState(false);

  const chatBottomRef = useRef<HTMLDivElement>(null);

  // 1. Fetch Session Info
  useEffect(() => {
    async function initSession() {
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('session_requests')
          .select('*')
          .eq('id', sessionId)
          .maybeSingle();

        if (data) {
          setSessionData(data as SessionRequest);
          if (user && data.teacher_id === user.id) {
            setIsTeacher(true);
          }
        } else {
          // Fallback demo session
          const demo: any = {
            id: sessionId,
            learner_id: user?.id || 'usr-learner-demo',
            teacher_id: 'usr-teacher-demo',
            target_language: 'te',
            bridge_language: 'en',
            learning_mode: 'spoken_only',
            preferred_medium: 'voice_call',
            custom_requirements: 'Everyday casual spoken Telugu practice without script.',
            status: 'accepted',
            created_at: new Date().toISOString(),
          };
          setSessionData(demo);
          setIsTeacher(profile?.role === 'teacher');
        }
      } catch (e) {
        console.warn('Session load notice:', e);
      } finally {
        setLoading(false);
      }
    }

    initSession();
  }, [sessionId, user, profile, supabase]);

  // 2. Fetch or Mock Messages
  useEffect(() => {
    // Initial welcome message from Mithra Teacher
    setMessages([
      {
        id: 'msg-init-1',
        session_id: sessionId,
        sender_id: 'system',
        message_type: 'system',
        content: 'Welcome to your TalkMithra Live Conversation Stage! Audio and transliteration tools are active.',
        created_at: new Date().toISOString(),
      },
      {
        id: 'msg-init-2',
        session_id: sessionId,
        sender_id: 'teacher',
        sender_name: isTeacher ? 'You (Teacher)' : 'Mithra Teacher',
        message_type: 'chat',
        content: 'Namaste! Great to meet you. Let us speak freely. I will post phonetic flashcards for any tricky words.',
        created_at: new Date().toISOString(),
        is_phonetic_card: true,
        phonetic_tag: {
          native: 'నమస్కారం / బాగున్నారా?',
          phonetic: 'Namaskaram / Baagunnara?',
          meaning: 'Hello / Are you well?',
          slangNote: 'Universal warm greeting',
        },
      },
    ]);
  }, [sessionId, isTeacher]);

  // Scroll to bottom on new message
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // 3. Simulated LiveKit WebRTC Audio / Video Connect
  useEffect(() => {
    async function connectRoom() {
      try {
        const res = await fetch('/api/livekit/token', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            room: `room-${sessionId}`,
            username: profile?.full_name || user?.email || 'Participant',
            sessionId,
          }),
        });
        const data = await res.json();
        if (data.token) {
          setLivekitConnected(true);
        }
      } catch (e) {
        console.warn('LiveKit token issuance notice in dev mode:', e);
        setLivekitConnected(true);
      }
    }

    connectRoom();
  }, [sessionId, profile, user]);

  // 4. Speech-to-Text Transcription Setup
  const toggleSpeechRecognition = () => {
    if (isTranscribing) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsTranscribing(false);
      return;
    }

    if (typeof window !== 'undefined' && ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = false;
      recognition.lang = sessionData?.target_language === 'te' ? 'te-IN' : 'en-IN';

      recognition.onresult = (event: any) => {
        const lastResultIndex = event.results.length - 1;
        const transcript = event.results[lastResultIndex][0].transcript;

        if (transcript.trim()) {
          const newMsg: SessionMessage = {
            id: `stt-${Date.now()}`,
            session_id: sessionId,
            sender_id: user?.id || 'learner',
            sender_name: profile?.full_name || 'Spoken Voice',
            message_type: 'transcript',
            content: `🎤 [Transcript]: "${transcript.trim()}"`,
            created_at: new Date().toISOString(),
          };
          setMessages((prev) => [...prev, newMsg]);
        }
      };

      recognition.onerror = () => {
        setIsTranscribing(false);
      };

      recognition.onend = () => {
        setIsTranscribing(false);
      };

      recognition.start();
      recognitionRef.current = recognition;
      setIsTranscribing(true);
    } else {
      alert('Speech-to-Text is not supported by your browser. Please use Chrome or Edge.');
    }
  };

  // 5. Send Chat Message with Moderation
  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    // Run AI content moderation scan
    const moderation = ModerationService.scan(inputText);
    if (moderation.isAbusive) {
      if (moderation.severity === 'high') {
        setModerationWarning(
          `Message blocked by AI Safety Shield: Contains prohibited offensive language (${moderation.reason}).`
        );
        return;
      } else {
        setModerationWarning(`Caution: Language flagged for safety (${moderation.reason}).`);
      }
    } else {
      setModerationWarning(null);
    }

    const newMsg: SessionMessage = {
      id: `msg-${Date.now()}`,
      session_id: sessionId,
      sender_id: user?.id || 'usr-active',
      sender_name: profile?.full_name || (isTeacher ? 'Teacher' : 'Learner'),
      message_type: 'chat',
      content: moderation.cleanText || inputText.trim(),
      created_at: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, newMsg]);
    setInputText('');
  };

  // 6. Post Phonetic Card
  const handlePostPhoneticCard = () => {
    if (!phoneticTrans.trim()) return;

    const newMsg: SessionMessage = {
      id: `msg-phonetic-${Date.now()}`,
      session_id: sessionId,
      sender_id: user?.id || 'teacher',
      sender_name: profile?.full_name || 'Teacher',
      message_type: 'chat',
      content: `Phonetic Card: ${phoneticTrans}`,
      is_phonetic_card: true,
      phonetic_tag: {
        native: phoneticNative || phoneticTrans,
        phonetic: phoneticTrans,
        meaning: phoneticMeaning || 'Conversational phrase',
        slangNote: phoneticSlang,
      },
      created_at: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, newMsg]);

    // Also add to extracted vocabulary for post-session AI drills
    setExtractedVocab((prev) => [
      ...prev,
      {
        phrase: phoneticNative || phoneticTrans,
        phonetic: phoneticTrans,
        meaning: phoneticMeaning || 'Conversational phrase',
        nuance: phoneticSlang || 'Practiced in live session',
      },
    ]);

    setPhoneticNative('');
    setPhoneticTrans('');
    setPhoneticMeaning('');
    setPhoneticSlang('');
    setShowPhoneticDialog(false);
  };

  // 7. Complete Session & Submit Report
  const handleCompleteSession = async () => {
    try {
      const reviewPayload = {
        session_id: sessionId,
        learner_id: sessionData?.learner_id || user?.id,
        teacher_id: sessionData?.teacher_id || 'teacher-id',
        learner_rating: sessionRating,
        teacher_notes: teacherSummary || 'Completed full conversational immersion practice.',
        vocabulary_extracted: extractedVocab,
        created_at: new Date().toISOString(),
      };

      // 1. Update session status
      await supabase
        .from('session_requests')
        .update({ status: 'completed' })
        .eq('id', sessionId);

      // 2. Insert report and review
      await supabase.from('session_reports_and_reviews').insert(reviewPayload);

      // Local storage fallback for instant demo
      const local = JSON.parse(localStorage.getItem('talkmithra_demo_sessions') || '[]');
      const updated = local.map((s: any) =>
        s.id === sessionId ? { ...s, status: 'completed' } : s
      );
      localStorage.setItem('talkmithra_demo_sessions', JSON.stringify(updated));
      localStorage.setItem(`session_report_${sessionId}`, JSON.stringify(reviewPayload));

      setShowEndSessionModal(false);

      // Route learner directly to AI Mithra Practice Studio, or teacher back to dashboard
      if (isTeacher) {
        router.push('/dashboard/teacher');
      } else {
        router.push(`/practice/${sessionId}`);
      }
    } catch (e) {
      console.error('Error completing session:', e);
      router.push(`/practice/${sessionId}`);
    }
  };

  // Play audio of phonetic card
  const handlePronounce = (text: string) => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      const u = new SpeechSynthesisUtterance(text);
      u.rate = 0.9;
      window.speechSynthesis.speak(u);
    }
  };

  const targetCfg = getLanguageConfig(sessionData?.target_language || 'te');
  const bridgeCfg = getLanguageConfig(sessionData?.bridge_language || 'en');

  // Mutual video active condition: ONLY active when BOTH parties consent
  const mutualVideoActive = myVideoConsent && remoteVideoConsent;

  return (
    <div className="min-h-screen bg-[#1C1917] text-[#FAF8F5] flex flex-col">
      {/* Top Session Bar */}
      <header className="h-16 px-4 sm:px-6 bg-[#292524] border-b border-[#44403C] flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href={isTeacher ? '/dashboard/teacher' : '/dashboard/learner'}
            className="flex items-center gap-2 group"
          >
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#D95D39] to-[#E8A838] flex items-center justify-center font-bold text-white text-xs">
              TM
            </div>
            <span className="font-extrabold text-sm tracking-tight text-white hidden sm:inline">
              Talk<span className="text-[#D95D39]">Mithra</span> Live Stage
            </span>
          </Link>

          <div className="h-4 w-px bg-[#44403C] hidden sm:block" />

          {/* Session Badges */}
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-full bg-[#D95D39]/20 border border-[#D95D39]/40 text-[#D95D39] text-[11px] font-bold">
              {targetCfg.nativeName} ({targetCfg.name})
            </span>
            <span className="px-2.5 py-1 rounded-full bg-[#44403C] text-[11px] text-[#A8A29E] hidden md:inline">
              Bridge: {bridgeCfg.name}
            </span>
            {sessionData?.learning_mode === 'spoken_only' && (
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 text-[10px] font-bold">
                Spoken-Only Track
              </span>
            )}
            <div className="hidden lg:flex items-center gap-1.5 ml-2">
              {normalizePreferredMedium(sessionData?.preferred_medium).map((m) => (
                <span
                  key={m}
                  className="px-2 py-0.5 rounded-full bg-[#1E3A5F]/40 border border-[#1E3A5F]/60 text-sky-300 text-[10px] font-bold capitalize"
                >
                  {m === 'voice' ? '🎙️ Voice' : m === 'chat' ? '💬 Chat' : m === 'video' ? '📹 Video' : '📊 Slides'}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Right Action Controls */}
        <div className="flex items-center gap-3">
          {/* Safety & Report Button */}
          <button
            onClick={() => setShowReportModal(true)}
            className="p-2 rounded-xl bg-[#44403C]/60 hover:bg-red-950/60 text-red-400 border border-red-500/30 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
            title="Report violation or safety concern"
          >
            <ShieldAlert className="w-4 h-4" />
            <span className="hidden sm:inline">{t('liveSession.reportUser', 'Safety & Report')}</span>
          </button>

          {/* End Session Button */}
          <button
            onClick={() => setShowEndSessionModal(true)}
            className="px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-md"
          >
            <PhoneOff className="w-4 h-4" />
            <span>{t('liveSession.endSession', 'End Session')}</span>
          </button>
        </div>
      </header>

      {/* Main Workspace Stage */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Left: Audio / Video Calling Stage */}
        <div className="lg:w-7/12 flex flex-col justify-between p-4 sm:p-6 bg-[#1C1917] border-b lg:border-b-0 lg:border-r border-[#44403C]">
          {/* Live Call Stage Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1 items-center">
            {/* Teacher Stage Card */}
            <div className="relative aspect-video rounded-3xl bg-[#292524] border border-[#44403C] overflow-hidden flex flex-col items-center justify-center p-6 shadow-xl">
              {mutualVideoActive ? (
                <div className="w-full h-full bg-[#44403C] flex items-center justify-center text-xs text-[#A8A29E]">
                  <span>[Mutual Video Active: Teacher Stream]</span>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-3">
                  <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-[#1E3A5F] to-[#2D5A88] flex items-center justify-center text-white font-extrabold text-2xl shadow-lg ring-4 ring-[#1E3A5F]/30 animate-pulse">
                    T
                  </div>
                  <div className="text-center">
                    <h4 className="font-bold text-sm text-white">
                      {isTeacher ? 'You (Mithra Teacher)' : 'Verified Mithra Teacher'}
                    </h4>
                    <p className="text-[11px] text-emerald-400 font-semibold flex items-center justify-center gap-1 mt-0.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                      Voice Calling Connected
                    </p>
                  </div>
                </div>
              )}

              {/* Status Pill */}
              <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-sm text-[10px] font-bold text-white flex items-center gap-1">
                <span>Teacher</span>
              </div>
            </div>

            {/* Learner Stage Card */}
            <div className="relative aspect-video rounded-3xl bg-[#292524] border border-[#44403C] overflow-hidden flex flex-col items-center justify-center p-6 shadow-xl">
              {mutualVideoActive ? (
                <div className="w-full h-full bg-[#44403C] flex items-center justify-center text-xs text-[#A8A29E]">
                  <span>[Mutual Video Active: Learner Stream]</span>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-3">
                  <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-[#D95D39] to-[#E8A838] flex items-center justify-center text-white font-extrabold text-2xl shadow-lg ring-4 ring-[#D95D39]/30">
                    L
                  </div>
                  <div className="text-center">
                    <h4 className="font-bold text-sm text-white">
                      {!isTeacher ? 'You (Learner)' : 'Student Learner'}
                    </h4>
                    <p className="text-[11px] text-emerald-400 font-semibold flex items-center justify-center gap-1 mt-0.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-500" />
                      Listening & Speaking
                    </p>
                  </div>
                </div>
              )}

              {/* Status Pill */}
              <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-sm text-[10px] font-bold text-white flex items-center gap-1">
                <span>Learner</span>
              </div>
            </div>
          </div>

          {/* Mutual Consent Notice & Warning */}
          <div className="mt-4 p-3 rounded-2xl bg-[#292524] border border-[#44403C] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2">
              <Video className="w-4 h-4 text-[#E8A838]" />
              <div>
                <span className="font-bold text-white block">Strict Mutual-Consent Video Protection</span>
                <span className="text-[10px] text-[#A8A29E]">
                  Video activates only when both teacher and learner explicitly allow camera.
                </span>
              </div>
            </div>

            {/* Consent Toggle Button */}
            <button
              onClick={() => {
                const nextConsent = !myVideoConsent;
                setMyVideoConsent(nextConsent);
                // In demo, simulate remote teacher/learner also agreeing after 1 sec
                if (nextConsent) {
                  setTimeout(() => setRemoteVideoConsent(true), 1200);
                } else {
                  setRemoteVideoConsent(false);
                }
              }}
              className={`px-3 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer ${
                myVideoConsent
                  ? 'bg-emerald-600 text-white'
                  : 'bg-[#44403C] text-white hover:bg-[#57534E]'
              }`}
            >
              {myVideoConsent ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Video className="w-3.5 h-3.5" />}
              <span>{myVideoConsent ? 'Video Allowed' : 'Allow Camera'}</span>
            </button>
          </div>

          {/* Bottom Stage Controls (Mic, Transcription, Phonetic Card Trigger) */}
          <div className="mt-4 pt-4 border-t border-[#44403C] flex flex-wrap items-center justify-center gap-3">
            {/* Mic Toggle */}
            <button
              onClick={() => setIsMicOn(!isMicOn)}
              className={`p-3.5 rounded-2xl font-bold text-xs flex items-center gap-2 transition-all cursor-pointer shadow-md ${
                isMicOn
                  ? 'bg-[#44403C] hover:bg-[#57534E] text-white'
                  : 'bg-red-600 text-white'
              }`}
            >
              {isMicOn ? <Mic className="w-5 h-5 text-emerald-400" /> : <MicOff className="w-5 h-5" />}
              <span>{isMicOn ? 'Mic On' : 'Mic Muted'}</span>
            </button>

            {/* STT Transcription Toggle */}
            <button
              onClick={toggleSpeechRecognition}
              className={`p-3.5 rounded-2xl font-bold text-xs flex items-center gap-2 transition-all cursor-pointer shadow-md ${
                isTranscribing
                  ? 'bg-emerald-600 text-white ring-2 ring-emerald-400 animate-pulse'
                  : 'bg-[#44403C] hover:bg-[#57534E] text-white'
              }`}
            >
              <Volume2 className="w-5 h-5" />
              <span>{isTranscribing ? 'Recording Speech Transcripts...' : 'Start Speech-to-Text'}</span>
            </button>

            {/* Teacher: Add Phonetic Card */}
            <button
              onClick={() => setShowPhoneticDialog(true)}
              className="p-3.5 rounded-2xl bg-gradient-to-r from-[#D95D39] to-[#E8A838] text-white font-bold text-xs flex items-center gap-2 shadow-md hover:opacity-95 transition-all cursor-pointer"
            >
              <Sparkles className="w-5 h-5" />
              <span>Post Phonetic Card</span>
            </button>
          </div>
        </div>

        {/* Right: Real-Time Chat, Transcripts & Notes Board */}
        <div className="lg:w-5/12 flex flex-col bg-[#292524] h-[600px] lg:h-auto">
          {/* Header tabs: Chat & Transcripts vs Presentation Notes */}
          <div className="p-3 border-b border-[#44403C] flex items-center gap-2">
            <button
              onClick={() => setActiveBoardTab('chat')}
              className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                activeBoardTab === 'chat'
                  ? 'bg-[#44403C] text-white shadow-sm'
                  : 'text-[#A8A29E] hover:text-white'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Live Chat & Transcripts</span>
            </button>

            <button
              onClick={() => setActiveBoardTab('notes')}
              className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                activeBoardTab === 'notes'
                  ? 'bg-[#44403C] text-white shadow-sm'
                  : 'text-[#A8A29E] hover:text-white'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Presentation & Notes</span>
            </button>
          </div>

          {/* Active Tab Content */}
          {activeBoardTab === 'chat' ? (
            <div className="flex-1 flex flex-col justify-between overflow-hidden">
              {/* Message Feed */}
              <div className="flex-1 p-4 overflow-y-auto space-y-3">
                {messages.map((msg) => {
                  if (msg.message_type === 'system') {
                    return (
                      <div
                        key={msg.id}
                        className="p-2.5 rounded-xl bg-[#1C1917]/60 border border-[#44403C] text-center text-[11px] text-[#A8A29E]"
                      >
                        {msg.content}
                      </div>
                    );
                  }

                  if (msg.is_phonetic_card && msg.phonetic_tag) {
                    const tag = msg.phonetic_tag;
                    return (
                      <div
                        key={msg.id}
                        className="p-4 rounded-2xl bg-gradient-to-tr from-[#FAF8F5] to-[#F3EFEA] border-2 border-[#D95D39] text-[#1C1917] shadow-lg"
                      >
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-[#D95D39] text-white">
                            Phonetic Card (No Alphabet)
                          </span>
                          <button
                            onClick={() => handlePronounce(tag.phonetic)}
                            className="p-1.5 rounded-lg bg-[#D95D39]/10 text-[#D95D39] hover:bg-[#D95D39]/20 transition-all cursor-pointer"
                            title="Pronounce phrase"
                          >
                            <Volume2 className="w-4 h-4" />
                          </button>
                        </div>
                        <h4 className="font-extrabold text-lg text-[#D95D39] tracking-wide">
                          {tag.phonetic}
                        </h4>
                        <p className="text-xs text-[#78716C] mb-2 font-medium">
                          {tag.native}
                        </p>
                        <div className="p-2 rounded-xl bg-white border border-[#E6DFD5] text-xs">
                          <span className="text-[#78716C] block text-[10px] uppercase font-bold">Meaning:</span>
                          <span className="font-bold text-[#1C1917]">{tag.meaning}</span>
                          {tag.slangNote && (
                            <p className="text-[11px] text-[#D95D39] mt-1 italic">
                              💡 Nuance: {tag.slangNote}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  }

                  if (msg.message_type === 'transcript') {
                    return (
                      <div
                        key={msg.id}
                        className="p-3 rounded-2xl bg-emerald-950/40 border border-emerald-500/30 text-xs text-emerald-300 italic"
                      >
                        {msg.content}
                      </div>
                    );
                  }

                  // Standard chat message
                  const isMine = msg.sender_id === user?.id;
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                    >
                      <span className="text-[10px] text-[#A8A29E] mb-1 px-1">
                        {msg.sender_name || 'Participant'}
                      </span>
                      <div
                        className={`p-3 rounded-2xl max-w-[85%] text-xs leading-relaxed ${
                          isMine
                            ? 'bg-[#D95D39] text-white rounded-tr-sm'
                            : 'bg-[#1C1917] text-white border border-[#44403C] rounded-tl-sm'
                        }`}
                      >
                        {msg.content}
                      </div>
                    </div>
                  );
                })}
                <div ref={chatBottomRef} />
              </div>

              {/* Chat Input & Moderation Alert */}
              <div className="p-3 border-t border-[#44403C] bg-[#1C1917]">
                {moderationWarning && (
                  <div className="mb-2 p-2 rounded-xl bg-red-950/80 border border-red-500/50 text-[11px] text-red-300 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-red-400" />
                    <span>{moderationWarning}</span>
                  </div>
                )}

                <form onSubmit={handleSendMessage} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder={t('liveSession.typePlaceholder', 'Type in English or native script...')}
                    className="flex-1 p-2.5 rounded-xl bg-[#292524] border border-[#44403C] text-xs text-white placeholder-[#78716C] focus:outline-none focus:ring-2 focus:ring-[#D95D39]"
                  />
                  <button
                    type="submit"
                    className="p-2.5 rounded-xl bg-[#D95D39] hover:bg-[#D95D39]/90 text-white transition-all cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>
            </div>
          ) : (
            // Notes & Whiteboard Tab
            <div className="flex-1 flex flex-col p-4">
              <span className="text-xs font-bold text-[#A8A29E] mb-2 block">
                Collaborative Lesson Notes & Whiteboard
              </span>
              <textarea
                value={sharedNotes}
                onChange={(e) => setSharedNotes(e.target.value)}
                className="flex-1 w-full p-4 rounded-2xl bg-[#1C1917] border border-[#44403C] text-xs font-mono text-[#FAF8F5] leading-relaxed resize-none focus:outline-none focus:ring-2 focus:ring-[#D95D39]"
              />
            </div>
          )}
        </div>
      </div>

      {/* Phonetic Tag Dialog Modal */}
      {showPhoneticDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md rounded-3xl bg-white border border-[#E6DFD5] text-[#1C1917] p-6 shadow-2xl"
          >
            <h3 className="font-extrabold text-base text-[#1C1917] mb-1">
              {t('liveSession.phoneticDialogTitle', 'Highlight Phonetic Phrase (No Alphabet)')}
            </h3>
            <p className="text-xs text-[#57534E] mb-4">
              Post an immediate pronunciation card for your student without requiring them to memorize native script.
            </p>

            <div className="space-y-3">
              <div>
                <label className="text-[10px] font-bold uppercase text-[#78716C] block mb-1">
                  {t('liveSession.phoneticPronunciation', 'Phonetic Pronunciation (English letters)')} *
                </label>
                <input
                  type="text"
                  value={phoneticTrans}
                  onChange={(e) => setPhoneticTrans(e.target.value)}
                  placeholder="e.g. Baagunnara? / Eppadi Irukeenga?"
                  className="w-full p-2.5 rounded-xl bg-[#FAF8F5] border border-[#E6DFD5] text-xs font-bold text-[#D95D39] focus:outline-none focus:ring-2 focus:ring-[#D95D39]"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase text-[#78716C] block mb-1">
                  {t('liveSession.nativePhrase', 'Native Script (Optional)')}
                </label>
                <input
                  type="text"
                  value={phoneticNative}
                  onChange={(e) => setPhoneticNative(e.target.value)}
                  placeholder="e.g. బాగున్నారా?"
                  className="w-full p-2.5 rounded-xl bg-[#FAF8F5] border border-[#E6DFD5] text-xs text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#D95D39]"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase text-[#78716C] block mb-1">
                  {t('liveSession.meaning', 'Meaning in Bridge Language')} *
                </label>
                <input
                  type="text"
                  value={phoneticMeaning}
                  onChange={(e) => setPhoneticMeaning(e.target.value)}
                  placeholder="e.g. How are you?"
                  className="w-full p-2.5 rounded-xl bg-[#FAF8F5] border border-[#E6DFD5] text-xs text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#D95D39]"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase text-[#78716C] block mb-1">
                  {t('liveSession.slangNote', 'Cultural Slang / Nuance Note')}
                </label>
                <input
                  type="text"
                  value={phoneticSlang}
                  onChange={(e) => setPhoneticSlang(e.target.value)}
                  placeholder="e.g. Friendly tone used among friends"
                  className="w-full p-2.5 rounded-xl bg-[#FAF8F5] border border-[#E6DFD5] text-xs text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#D95D39]"
                />
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-[#E6DFD5] flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowPhoneticDialog(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-[#57534E] hover:bg-[#FAF8F5] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handlePostPhoneticCard}
                className="px-4 py-2 rounded-xl bg-[#D95D39] text-white text-xs font-bold hover:bg-[#D95D39]/90 cursor-pointer"
              >
                {t('liveSession.savePhonetic', 'Post Phonetic Card')}
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* End Session & Report Summary Modal */}
      {showEndSessionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white border border-[#E6DFD5] text-[#1C1917] p-6 sm:p-8 shadow-2xl"
          >
            <h3 className="font-extrabold text-xl text-[#1C1917] mb-1">
              End Conversation & Submit Lesson Report
            </h3>
            <p className="text-xs text-[#57534E] mb-6">
              Your transcript and extracted phrases feed directly into the AI Voice Mithra Practice Studio.
            </p>

            <div className="space-y-5">
              {/* Star Rating */}
              <div>
                <label className="text-xs font-bold text-[#1C1917] block mb-2">
                  Session Mutual Rating (1–5 Stars)
                </label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setSessionRating(star)}
                      className="p-1 text-amber-400 hover:scale-110 transition-transform cursor-pointer"
                    >
                      <Star
                        className={`w-7 h-7 ${
                          star <= sessionRating ? 'fill-amber-400 text-amber-400' : 'text-[#E6DFD5]'
                        }`}
                      />
                    </button>
                  ))}
                  <span className="text-xs font-bold text-[#78716C] ml-2">
                    {sessionRating} out of 5 Stars
                  </span>
                </div>
              </div>

              {/* Teacher Summary Notes */}
              <div>
                <label className="text-xs font-bold text-[#1C1917] block mb-1">
                  Teacher Feedback & Cultural Nuance Notes
                </label>
                <textarea
                  rows={3}
                  value={teacherSummary}
                  onChange={(e) => setTeacherSummary(e.target.value)}
                  placeholder="Summarize the learner's pronunciation progress, cadence, and tips for improvement..."
                  className="w-full p-3 rounded-2xl bg-[#FAF8F5] border border-[#E6DFD5] text-xs text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#D95D39]"
                />
              </div>

              {/* Extracted Vocabulary Items */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold text-[#1C1917]">
                    Key Phrases Extracted for AI Mithra Drills ({extractedVocab.length})
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setExtractedVocab((prev) => [
                        ...prev,
                        {
                          phrase: '',
                          phonetic: '',
                          meaning: '',
                          nuance: '',
                        },
                      ])
                    }
                    className="text-xs font-bold text-[#D95D39] flex items-center gap-1 hover:underline cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Phrase</span>
                  </button>
                </div>

                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {extractedVocab.map((v, i) => (
                    <div
                      key={i}
                      className="p-3 rounded-xl bg-[#FAF8F5] border border-[#E6DFD5] flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="flex-1 grid grid-cols-2 gap-2">
                        <span className="font-bold text-[#D95D39]">{v.phonetic || 'Phonetic text'}</span>
                        <span className="text-[#57534E] truncate">{v.meaning || 'Meaning'}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setExtractedVocab((prev) => prev.filter((_, idx) => idx !== i))
                        }
                        className="text-red-500 hover:text-red-700 p-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="mt-6 pt-4 border-t border-[#E6DFD5] flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowEndSessionModal(false)}
                className="px-4 py-2.5 rounded-xl text-xs font-semibold text-[#57534E] hover:bg-[#FAF8F5] cursor-pointer"
              >
                Return to Call
              </button>
              <button
                type="button"
                onClick={handleCompleteSession}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#D95D39] to-[#E8A838] text-white text-xs font-bold shadow-warm-sm hover:shadow-warm-md cursor-pointer"
              >
                Submit Report & Launch AI Practice
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Safety Report Modal */}
      <ReportComplaintModal
        isOpen={showReportModal}
        onClose={() => setShowReportModal(false)}
        sessionId={sessionId}
        reportedUserId={isTeacher ? sessionData?.learner_id : sessionData?.teacher_id}
        reportedUserName={isTeacher ? 'Learner' : 'Teacher'}
      />
    </div>
  );
}

export default function LiveSessionRoomPage(props: PageProps) {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen bg-[#1C1917] flex items-center justify-center text-xs text-[#A8A29E]">
          Connecting to Live Conversation Stage...
        </div>
      }
    >
      <LiveSessionRoomInner {...props} />
    </React.Suspense>
  );
}
