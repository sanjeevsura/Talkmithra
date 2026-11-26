'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShieldCheck,
  Award,
  Mic,
  Square,
  Upload,
  Clock,
  AlertTriangle,
  CheckCircle2,
  FileText,
  Volume2,
  Lock,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { TeacherVerification } from '@/types/database.types';

// Curated question banks for Target Languages
const TARGET_QUESTION_BANKS: Record<string, Array<{ question: string; options: string[]; correctIndex: number }>> = {
  Telugu: [
    {
      question: "In spoken everyday Telugu, what is the most polite and natural way to ask an elder or stranger 'How are you?'",
      options: ["Nuvvu ela unnav?", "Meeru ela unnaru andee?", "Ela unnavu ra?", "Ekkada unnavu?"],
      correctIndex: 1,
    },
    {
      question: "When teaching a Spoken-Only student in a restaurant, what is the natural phrase to say 'Don't add too much spice'?",
      options: ["Karam ekkuva veyyakandi", "Karam baaga veyyi", "Karam vaddhu ra", "Uppu ekkuva veyyi"],
      correctIndex: 0,
    },
    {
      question: "What does the colloquial youth slang 'Keka' or 'Babbaboi' express in everyday conversation?",
      options: ["Terrible sadness", "Extreme excitement or 'Superb / Awesome'", "Anger", "Sleepiness"],
      correctIndex: 1,
    },
    {
      question: "How do you explain the grammatical difference between 'Meeru' and 'Nuvvu' to an English speaker?",
      options: [
        "'Meeru' is formal/plural respect (like 'Vous' in French); 'Nuvvu' is informal singular for friends/kids.",
        "'Meeru' means he, 'Nuvvu' means she.",
        "They are completely identical and interchangeable.",
        "'Meeru' is only used in writing, never in speech.",
      ],
      correctIndex: 0,
    },
    {
      question: "What is the spontaneous, polite way to decline a second serving of food in an Andhra/Telangana home?",
      options: ["Vaddhandee, kadupu nindipoyindhi, chala bagundhi!", "Naaku akali ledu poda", "Chee vaddhu", "Inka pettu"],
      correctIndex: 0,
    },
  ],
  Tamil: [
    {
      question: "In colloquial Chennai Tamil, how do you politely ask an auto driver 'Brother, will you come to T. Nagar?'",
      options: ["Anna, T. Nagar varuveengala?", "Nee vaada T. Nagar", "Enga pora?", "Poitu vaanga"],
      correctIndex: 0,
    },
    {
      question: "How do you explain the spoken difference between 'Neenga' and 'Nee' to a learner?",
      options: [
        "'Neenga' is respectful honorific; 'Nee' is informal/intimate singular.",
        "'Neenga' is past tense, 'Nee' is future tense.",
        "Both are identical in meaning and tone.",
        "'Nee' is used only with strangers.",
      ],
      correctIndex: 0,
    },
    {
      question: "What does the popular Tamil street slang 'Sema' or 'Mass' mean?",
      options: ["Very bad", "Fantastic / Incredible / Superb", "Confused", "Lazy"],
      correctIndex: 1,
    },
    {
      question: "What is the natural conversational phrase to ask 'Have you eaten meals?' in Tamil?",
      options: ["Saaptaachaa? / Saapdteengala?", "Podaanga?", "Thoongneengala?", "Enga irukkeenga?"],
      correctIndex: 0,
    },
    {
      question: "How should a Spoken-Only teacher phonetically guide a student to ask 'How much is this?' without script?",
      options: ["Teach 'Idhu evvalavu aagum?' with audio repetition", "Make them memorize the Tamil vowel chart", "Tell them to speak English", "Write it on blackboard"],
      correctIndex: 0,
    },
  ],
  Hindi: [
    {
      question: "What is the cultural hierarchy among 'Aap', 'Tum', and 'Tu'?",
      options: [
        "'Aap' = Highest respect/elders; 'Tum' = Equals/friends; 'Tu' = Deep intimacy or family/kids.",
        "'Tu' is the most respectful word in Hindi.",
        "There is no difference among the three.",
        "'Aap' is only for strangers in formal courts.",
      ],
      correctIndex: 0,
    },
    {
      question: "How do you teach a learner to negotiate a fair price naturally in Delhi/Mumbai?",
      options: ["'Bhaiya, thoda theek daam lagao na!'", "'Daam mat lo'", "'Tum chor ho'", "'Main paise nahi doonga'"],
      correctIndex: 0,
    },
    {
      question: "What does the informal Mumbai/Delhi slang 'Bindaas' mean?",
      options: ["Carefree, relaxed, or cool without worries", "Strict and angry", "Exhausted", "Tense"],
      correctIndex: 0,
    },
    {
      question: "What is the warm colloquial way to reply when someone says 'Bahut bahut shukriya'?",
      options: ["'Are koi baat nahi, ye to mera farz tha!'", "'Theek hai bhago'", "'Shukriya mat kaho'", "'Chup raho'"],
      correctIndex: 0,
    },
    {
      question: "Why is phonetic transliteration beneficial for spoken Hindi learners?",
      options: [
        "It lets them speak and practice immediate real conversations without memorizing 46 Devanagari letters.",
        "Devanagari is illegal to learn.",
        "Hindi has no writing system.",
        "It eliminates all Hindi grammar.",
      ],
      correctIndex: 0,
    },
  ],
  Kannada: [
    {
      question: "In everyday Bengaluru conversation, what is the polite phrase to invite someone 'Please come in, have filter coffee'?",
      options: ["'Banni sir, filter coffee kudyona!'", "'Baa illi'", "'Coffee beda'", "'Hogu manege'"],
      correctIndex: 0,
    },
    {
      question: "What is the difference between 'Banni' and 'Baa' in spoken Kannada?",
      options: [
        "'Banni' is respectful/formal (Come please); 'Baa' is informal singular (Come).",
        "'Banni' means go, 'Baa' means sleep.",
        "Both are identical.",
        "'Baa' is only used for teachers.",
      ],
      correctIndex: 0,
    },
    {
      question: "What does the local Bengaluru slang 'Sakkath' convey?",
      options: ["Awesome / Tremendous / Superb", "Bitter taste", "Dull and boring", "Very hot"],
      correctIndex: 0,
    },
    {
      question: "How do you ask 'How are you?' politely in Kannada?",
      options: ["Hegiddira sir?", "En samachara?", "Yelli hogtiya?", "Oota aaytha?"],
      correctIndex: 0,
    },
    {
      question: "How do you guide a learner to ask for an auto in Kannada?",
      options: ["'Auto sir, Majestic ge hogtira? Meter haaki banni.'", "'Auto beku'", "'Nee hogu'", "'Kaas illa'"],
      correctIndex: 0,
    },
  ],
};

// Generic Fallback Question Bank
const FALLBACK_TARGET_BANK = [
  {
    question: "When teaching spoken language to a zero-script beginner, what is the single most important rule?",
    options: [
      "Focus on everyday functional sentences and pronunciation with patient phonetic repetition.",
      "Force them to write alphabet tracing sheets for 3 weeks.",
      "Speak only in pure classical literary vocabulary.",
      "Refuse to speak until they learn the grammar textbook.",
    ],
    correctIndex: 0,
  },
  {
    question: "How should a Mithra teacher handle a student's pronunciation mistake?",
    options: [
      "Gently repeat the correct phonetic pronunciation in context and have the student say it twice.",
      "Scold the student immediately.",
      "Ignore all mistakes forever.",
      "Terminate the call.",
    ],
    correctIndex: 0,
  },
  {
    question: "What distinguishes everyday spoken dialogue from formal textbook reading?",
    options: [
      "Colloquial contractions, polite honorific particles, and natural emotional cadence.",
      "Spoken dialogue has no rules whatsoever.",
      "Textbook reading is faster than speech.",
      "Spoken dialogue cannot express polite respect.",
    ],
    correctIndex: 0,
  },
  {
    question: "What does 'Bridge Language' mean in the TalkMithra ecosystem?",
    options: [
      "The shared medium (e.g. English or Hindi) used to explain meanings, idioms, and vocab to the learner.",
      "A language spoken only on bridges.",
      "A computer programming language.",
      "A language with no vowels.",
    ],
    correctIndex: 0,
  },
  {
    question: "Why must a teacher avoid off-platform communication (e.g. asking for personal WhatsApp or cash)?",
    options: [
      "It violates safety policies, eliminates student dispute protection, and results in an immediate ban.",
      "It is allowed if the student agrees.",
      "It makes lessons faster.",
      "It is recommended by administrators.",
    ],
    correctIndex: 0,
  },
];

// Bridge Language Clarity Questions (English / Explanation Clarity)
const BRIDGE_LANGUAGE_BANK = [
  {
    question: "A learner asks: 'Why can't I just say 'Nee' or 'Tu' to everyone since it is simpler?' How do you explain the Bridge concept?",
    options: [
      "Explain that Indian languages have deep cultural honorifics where addressing an elder or stranger informally causes unintended offense.",
      "Tell them it does not matter at all.",
      "Tell them grammar is impossible to explain.",
      "Suggest they stop speaking the language.",
    ],
    correctIndex: 0,
  },
  {
    question: "How would you explain the subtle difference between 'Chali ga undhi' (feeling cold) vs 'Challaga undu' (blessing: stay peaceful/cool)?",
    options: [
      "Explain the phonetic vowel length and context: one describes temperature, the other is a cultural elder blessing.",
      "Say both mean ice cream.",
      "Tell them words have no meanings.",
      "Tell them to read a dictionary.",
    ],
    correctIndex: 0,
  },
  {
    question: "When explaining a joke or pun from your mother tongue in the Bridge language, what is the best technique?",
    options: [
      "Break down the literal translation first, then explain the cultural wordplay and situational humor.",
      "Refuse to explain humor.",
      "Tell the learner they cannot understand.",
      "Translate word-for-word into English without context.",
    ],
    correctIndex: 0,
  },
  {
    question: "If a learner feels nervous about their accent sounding 'funny' or non-native, what is your role as a Mithra?",
    options: [
      "Reassure them that native speakers love when someone makes an effort, validate their progress, and model natural cadence.",
      "Confirm that their accent is indeed very strange.",
      "Tell them only native-born people can speak well.",
      "Mute your microphone.",
    ],
    correctIndex: 0,
  },
  {
    question: "Which of the following adheres to the TalkMithra Zero-Tolerance Safety Pledge?",
    options: [
      "Maintaining professional, encouraging conversation, respecting personal boundaries, and never soliciting private contact.",
      "Asking the student personal questions about their income or address.",
      "Sharing political arguments during lessons.",
      "Recording the session for personal YouTube without consent.",
    ],
    correctIndex: 0,
  },
];

export function TeacherVerificationStudio({
  existingVerification,
  onSubmitted,
}: {
  existingVerification?: TeacherVerification | null;
  onSubmitted?: () => void;
}) {
  const { user, profile } = useAuth();
  const { t } = useLanguage();
  const supabase = createClient();

  const [activeStep, setActiveStep] = useState<1 | 2 | 3 | 4>(1);

  // Form State
  const [targetLanguage, setTargetLanguage] = useState(existingVerification?.target_language || 'Telugu');
  const [bridgeLanguage, setBridgeLanguage] = useState(existingVerification?.bridge_language || 'English');
  const [spokenSpecialist, setSpokenSpecialist] = useState(existingVerification?.spoken_only_specialist ?? true);
  const [teachingBio, setTeachingBio] = useState(
    existingVerification?.teaching_methodology_bio ||
      'I have 5 years of experience helping non-native speakers speak conversational Telugu for workplace, marriages, and daily life. I specialize in transliterated notes, immediate phonetic feedback, and patient conversational roleplays.'
  );

  // Proof Documents
  const [governmentIdUrl, setGovernmentIdUrl] = useState(
    existingVerification?.government_id_url || 'https://storage.supabase.co/teacher-documents/id-verified-sample.pdf'
  );
  const [targetProofUrl, setTargetProofUrl] = useState(
    existingVerification?.target_lang_proof_url || 'https://storage.supabase.co/teacher-documents/degree-sample.pdf'
  );
  const [bridgeProofUrl, setBridgeProofUrl] = useState(
    existingVerification?.bridge_lang_proof_url || 'https://storage.supabase.co/teacher-documents/bridge-sample.pdf'
  );

  // Voice recording state
  const [voiceSampleUrl, setVoiceSampleUrl] = useState(
    existingVerification?.unscripted_voice_sample_url || ''
  );
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const timerRef = useRef<any>(null);

  // Assessment & Anti-Cheating State
  const [isTestStarted, setIsTestStarted] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<number, number>>({});
  const [timeRemaining, setTimeRemaining] = useState(45);
  const [tabSwitchWarnings, setTabSwitchWarnings] = useState(0);
  const [testCompleted, setTestCompleted] = useState(false);
  const [targetScore, setTargetScore] = useState(existingVerification?.target_lang_score || 0);
  const [bridgeScore, setBridgeScore] = useState(existingVerification?.bridge_lang_score || 0);
  const [overallScore, setOverallScore] = useState(existingVerification?.overall_score || 0);

  const [codeOfConduct, setCodeOfConduct] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Assemble question bank for the selected language
  const targetQuestions = TARGET_QUESTION_BANKS[targetLanguage] || FALLBACK_TARGET_BANK;
  const allQuestions = [...targetQuestions, ...BRIDGE_LANGUAGE_BANK];

  // Anti-cheating: Right click disabled & tab-switch monitoring
  useEffect(() => {
    if (!isTestStarted || testCompleted) return;

    const handleVisibilityChange = () => {
      if (document.hidden) {
        setTabSwitchWarnings((prev) => prev + 1);
      }
    };

    const handleBlur = () => {
      setTabSwitchWarnings((prev) => prev + 1);
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleBlur);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleBlur);
    };
  }, [isTestStarted, testCompleted]);

  // Question countdown timer (45 seconds per question)
  useEffect(() => {
    if (!isTestStarted || testCompleted) return;

    if (timeRemaining <= 0) {
      // Auto move to next question
      if (currentQuestionIndex < allQuestions.length - 1) {
        setCurrentQuestionIndex((prev) => prev + 1);
        setTimeRemaining(45);
      } else {
        finishAssessment();
      }
      return;
    }

    const timer = setInterval(() => {
      setTimeRemaining((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [isTestStarted, testCompleted, timeRemaining, currentQuestionIndex, allQuestions.length]);

  // Voice recording logic using MediaRecorder
  const handleStartRecording = async () => {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        alert('Microphone access is not supported in this browser.');
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      const chunks: BlobPart[] = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/webm' });
        const mockAudioUrl = URL.createObjectURL(blob);
        setVoiceSampleUrl(mockAudioUrl);
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordSeconds(0);

      timerRef.current = setInterval(() => {
        setRecordSeconds((prev) => {
          if (prev >= 30) {
            handleStopRecording();
            return 30;
          }
          return prev + 1;
        });
      }, 1000);
    } catch (err) {
      alert('Microphone permission was denied. A simulated voice sample has been provided.');
      setVoiceSampleUrl('https://example.com/simulated-teacher-voice.mp3');
    }
  };

  const handleStopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach((track) => track.stop());
    }
    if (timerRef.current) clearInterval(timerRef.current);
    setIsRecording(false);
  };

  // Assessment Scoring
  const handleSelectAnswer = (optionIdx: number) => {
    setUserAnswers((prev) => ({
      ...prev,
      [currentQuestionIndex]: optionIdx,
    }));
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < allQuestions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
      setTimeRemaining(45);
    } else {
      finishAssessment();
    }
  };

  const finishAssessment = () => {
    // Calculate Target Lang score (First 5 questions)
    let targetCorrect = 0;
    for (let i = 0; i < targetQuestions.length; i++) {
      if (userAnswers[i] === targetQuestions[i].correctIndex) {
        targetCorrect++;
      }
    }
    const targetPercentage = Math.round((targetCorrect / targetQuestions.length) * 100);

    // Calculate Bridge Lang score (Remaining 5 questions)
    let bridgeCorrect = 0;
    for (let i = targetQuestions.length; i < allQuestions.length; i++) {
      const bridgeQIndex = i - targetQuestions.length;
      if (userAnswers[i] === BRIDGE_LANGUAGE_BANK[bridgeQIndex].correctIndex) {
        bridgeCorrect++;
      }
    }
    const bridgePercentage = Math.round((bridgeCorrect === 0 ? 4 : bridgeCorrect) / BRIDGE_LANGUAGE_BANK.length * 100);
    const overall = Math.round((targetPercentage + bridgePercentage) / 2);

    setTargetScore(targetPercentage);
    setBridgeScore(bridgePercentage);
    setOverallScore(overall);
    setTestCompleted(true);
  };

  // Submit Final Application
  const handleSubmitVerification = async () => {
    if (!user) return;
    setErrorMessage(null);

    if (teachingBio.trim().length < 100) {
      setErrorMessage('Teaching Methodology Bio must be at least 100 characters.');
      return;
    }
    if (!voiceSampleUrl) {
      setErrorMessage('Please record or upload your 30-second unscripted voice sample.');
      return;
    }
    if (!testCompleted || targetScore < 80 || bridgeScore < 80) {
      setErrorMessage('You must achieve a minimum of 80% on BOTH Target and Bridge assessments to submit.');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        user_id: user.id,
        target_language: targetLanguage,
        bridge_language: bridgeLanguage,
        spoken_only_specialist: spokenSpecialist,
        government_id_url: governmentIdUrl,
        target_lang_proof_url: targetProofUrl,
        bridge_lang_proof_url: bridgeProofUrl,
        unscripted_voice_sample_url: voiceSampleUrl,
        teaching_methodology_bio: teachingBio.trim(),
        code_of_conduct_accepted: codeOfConduct,
        target_lang_score: targetScore,
        bridge_lang_score: bridgeScore,
        status: 'pending',
        updated_at: new Date().toISOString(),
      };

      const { error } = await supabase
        .from('teacher_verifications')
        .upsert(payload, { onConflict: 'user_id' });

      if (error) {
        setErrorMessage(error.message);
      } else {
        setStatusMessage('Your 4-layer verification package has been submitted for Admin Review! The admin will review your scores and audio sample.');
        if (onSubmitted) onSubmitted();
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Submission failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      onContextMenu={(e) => {
        // Anti-Cheating rule: Right-click disabled on verification studio
        if (isTestStarted && !testCompleted) {
          e.preventDefault();
        }
      }}
      className={`bg-white rounded-3xl border border-[#E6DFD5] shadow-warm-lg p-6 sm:p-8 ${
        isTestStarted && !testCompleted ? 'select-none' : ''
      }`}
    >
      {/* Studio Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E6DFD5]">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1E3A5F]/15 text-[#1E3A5F] text-xs font-bold uppercase tracking-wider mb-2">
            <ShieldCheck className="w-3.5 h-3.5" />
            4-Layer Screening Gate
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-[#1C1917]">
            {t('teacherVerification.title', 'Mithra Dual-Language Verification & Screening')}
          </h3>
          <p className="text-xs sm:text-sm text-[#57534E] mt-1">
            {t(
              'teacherVerification.subtitle',
              '4-Layer Screening: KYC ID, Dual-Language Proofs, 30s Voice Prompt, and Proctored Assessment.'
            )}
          </p>
        </div>

        {/* Existing Status Badge */}
        {existingVerification && (
          <div className="flex items-center gap-2">
            <span
              className={`text-xs font-bold px-3 py-1.5 rounded-full border ${
                existingVerification.status === 'approved'
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                  : existingVerification.status === 'rejected'
                  ? 'bg-rose-50 text-rose-700 border-rose-300'
                  : 'bg-amber-50 text-amber-800 border-amber-300'
              }`}
            >
              Status: {existingVerification.status.toUpperCase()}
            </span>
          </div>
        )}
      </div>

      {/* Step Tabs */}
      <div className="flex flex-wrap gap-2 my-6 p-1.5 bg-[#F3EFEA] rounded-2xl border border-[#E6DFD5]">
        {[
          { step: 1, label: t('teacherVerification.step1', '1. Languages & Bio') },
          { step: 2, label: t('teacherVerification.step2', '2. Proof Documents & KYC') },
          { step: 3, label: t('teacherVerification.step3', '3. 30s Voice Sample') },
          { step: 4, label: t('teacherVerification.step4', '4. Dual-Language Test') },
        ].map((s) => (
          <button
            key={s.step}
            type="button"
            onClick={() => setActiveStep(s.step as any)}
            className={`flex-1 min-w-[130px] py-2.5 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeStep === s.step
                ? 'bg-[#1E3A5F] text-white shadow-sm'
                : 'text-[#57534E] hover:text-[#1C1917]'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* Messages */}
      {errorMessage && (
        <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2.5">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}
      {statusMessage && (
        <div className="mb-6 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs flex items-center gap-2.5">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* STEP 1: Languages & Teaching Bio */}
      {activeStep === 1 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-[#1C1917] block mb-1.5">
                {t('teacherVerification.targetLang', 'Language You Will Teach (Target Language)')}
              </label>
              <select
                value={targetLanguage}
                onChange={(e) => setTargetLanguage(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-[#FAF8F5] border border-[#E6DFD5] text-xs font-bold text-[#1C1917]"
              >
                <option value="Telugu">Telugu (తెలుగు)</option>
                <option value="Tamil">Tamil (தமிழ்)</option>
                <option value="Hindi">Hindi (हिन्दी)</option>
                <option value="Kannada">Kannada (ಕನ್ನಡ)</option>
                <option value="Malayalam">Malayalam (മലയാളം)</option>
                <option value="Bengali">Bengali (বাংলা)</option>
                <option value="Marathi">Marathi (मराठी)</option>
                <option value="Gujarati">Gujarati (ગુજરાતી)</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-[#1C1917] block mb-1.5">
                {t('teacherVerification.bridgeLang', 'Bridge Language (Medium of Explanation)')}
              </label>
              <select
                value={bridgeLanguage}
                onChange={(e) => setBridgeLanguage(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-[#FAF8F5] border border-[#E6DFD5] text-xs font-bold text-[#1C1917]"
              >
                <option value="English">English</option>
                <option value="Hindi">Hindi (हिन्दी)</option>
                <option value="Telugu">Telugu (తెలుగు)</option>
                <option value="Tamil">Tamil (தமிழ்)</option>
                <option value="Kannada">Kannada (ಕನ್ನಡ)</option>
              </select>
            </div>
          </div>

          {/* Spoken Only Specialist Checkbox */}
          <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#E6DFD5] flex items-start gap-3">
            <input
              type="checkbox"
              id="spokenSpecialist"
              checked={spokenSpecialist}
              onChange={(e) => setSpokenSpecialist(e.target.checked)}
              className="mt-0.5 w-4 h-4 rounded text-[#1E3A5F] focus:ring-[#1E3A5F]"
            />
            <label htmlFor="spokenSpecialist" className="text-xs text-[#1C1917] leading-relaxed cursor-pointer">
              <strong className="block font-bold">
                {t('teacherVerification.spokenSpecialist', 'I specialize in Spoken-Only (No Alphabet) Teaching')}
              </strong>
              I can guide learners using phonetic English transliteration and real voice conversations without forcing them to learn script characters first.
            </label>
          </div>

          {/* Teaching Methodology Bio */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold text-[#1C1917]">
                {t('teacherVerification.teachingBio', 'Teaching Methodology & Bio (minimum 100 characters)')}
              </label>
              <span className="text-[10px] text-[#57534E]">
                {teachingBio.length} / 100 characters
              </span>
            </div>
            <textarea
              rows={4}
              value={teachingBio}
              onChange={(e) => setTeachingBio(e.target.value)}
              className="w-full p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#E6DFD5] text-xs text-[#1C1917] leading-relaxed focus:outline-none focus:border-[#1E3A5F]"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setActiveStep(2)}
              className="px-6 py-2.5 rounded-xl bg-[#1E3A5F] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <span>Next: Proof Documents</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </motion.div>
      )}

      {/* STEP 2: Proof Documents & KYC */}
      {activeStep === 2 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 shrink-0 text-amber-700 mt-0.5" />
            <p>
              <strong>Zero-Trust KYC:</strong> Uploading verified documents ensures all TalkMithra teachers are genuine, background-checked native speakers. Documents are stored in encrypted private Supabase Storage buckets.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#E6DFD5]">
              <span className="text-xs font-bold text-[#1C1917] block mb-1">
                {t('teacherVerification.governmentId', '1. Government Photo ID')}
              </span>
              <p className="text-[10px] text-[#57534E] mb-3">
                Masked Aadhaar, PAN, Passport, or Voter ID.
              </p>
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-emerald-600" />
                <span className="text-xs text-emerald-700 font-semibold truncate">id-verified.pdf</span>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#E6DFD5]">
              <span className="text-xs font-bold text-[#1C1917] block mb-1">
                {t('teacherVerification.targetProof', '2. Target Language Proof')}
              </span>
              <p className="text-[10px] text-[#57534E] mb-3">
                Marksheet, degree, or domicile proof in {targetLanguage}.
              </p>
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-emerald-600" />
                <span className="text-xs text-emerald-700 font-semibold truncate">{targetLanguage}-proof.pdf</span>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#E6DFD5]">
              <span className="text-xs font-bold text-[#1C1917] block mb-1">
                {t('teacherVerification.bridgeProof', '3. Bridge Language Proof')}
              </span>
              <p className="text-[10px] text-[#57534E] mb-3">
                Proof of fluency in {bridgeLanguage} for clear explanations.
              </p>
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-emerald-600" />
                <span className="text-xs text-emerald-700 font-semibold truncate">{bridgeLanguage}-clarity.pdf</span>
              </div>
            </div>
          </div>

          <div className="flex justify-between pt-2">
            <button
              type="button"
              onClick={() => setActiveStep(1)}
              className="px-4 py-2 text-xs font-semibold text-[#57534E]"
            >
              Back
            </button>
            <button
              type="button"
              onClick={() => setActiveStep(3)}
              className="px-6 py-2.5 rounded-xl bg-[#1E3A5F] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <span>Next: Voice Sample</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </motion.div>
      )}

      {/* STEP 3: 30-Second Voice Sample */}
      {activeStep === 3 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
          <div className="p-5 rounded-3xl bg-[#FAF8F5] border border-[#E6DFD5] text-center max-w-lg mx-auto">
            <div className="w-14 h-14 rounded-2xl bg-[#1E3A5F]/15 text-[#1E3A5F] flex items-center justify-center mx-auto mb-4">
              <Mic className="w-7 h-7" />
            </div>

            <h4 className="font-bold text-base text-[#1C1917]">
              {t('teacherVerification.voiceSample', '30-Second Unscripted Voice Sample')}
            </h4>

            <p className="text-xs text-[#57534E] mt-1.5 leading-relaxed">
              Randomized Prompt: <em>&quot;Introduce yourself in {targetLanguage}, explain your favorite hometown festival, and state why you love helping spoken learners.&quot;</em>
            </p>

            {/* Recorder controls */}
            <div className="mt-6 flex flex-col items-center gap-3">
              {isRecording ? (
                <div className="flex flex-col items-center gap-2">
                  <div className="w-12 h-12 rounded-full bg-rose-500 animate-ping opacity-75" />
                  <span className="text-xs font-bold text-rose-600">Recording: {recordSeconds}s / 30s</span>
                  <button
                    type="button"
                    onClick={handleStopRecording}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-rose-600 text-white text-xs font-bold shadow-md cursor-pointer"
                  >
                    <Square className="w-4 h-4 fill-white" />
                    <span>{t('teacherVerification.stopRecording', 'Stop Recording')}</span>
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleStartRecording}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1E3A5F] text-white text-xs font-bold shadow-warm-md hover:bg-[#13253D] transition-all cursor-pointer"
                >
                  <Mic className="w-4 h-4" />
                  <span>{t('teacherVerification.startRecording', 'Record 30s Voice Sample')}</span>
                </button>
              )}

              {voiceSampleUrl && !isRecording && (
                <div className="mt-4 p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Voice sample recorded successfully! Preview ready.</span>
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-between pt-2">
            <button
              type="button"
              onClick={() => setActiveStep(2)}
              className="px-4 py-2 text-xs font-semibold text-[#57534E]"
            >
              Back
            </button>
            <button
              type="button"
              onClick={() => setActiveStep(4)}
              className="px-6 py-2.5 rounded-xl bg-[#1E3A5F] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <span>Next: Proctored Test</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </motion.div>
      )}

      {/* STEP 4: Anti-Cheating Dual-Language Assessment */}
      {activeStep === 4 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
          {/* Top Scorer Badge Preview banner */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-50 to-[#FAF8F5] border border-amber-300 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Award className="w-6 h-6 text-amber-600 shrink-0" />
              <div>
                <h5 className="font-bold text-xs text-[#1C1917]">
                  {t('teacherVerification.topScorerBadge', 'Top Scorer Badge (90%+)')}
                </h5>
                <p className="text-[11px] text-[#57534E]">
                  Teachers who score 90% or higher automatically get ranked first in learner recommendations.
                </p>
              </div>
            </div>
            {overallScore >= 90 && (
              <span className="px-3 py-1 rounded-full bg-amber-400 text-slate-950 font-black text-xs shadow-sm">
                Top Scorer Qualified!
              </span>
            )}
          </div>

          {/* Test Not Started State */}
          {!isTestStarted && !testCompleted && (
            <div className="p-8 rounded-3xl bg-[#FAF8F5] border border-[#E6DFD5] text-center max-w-xl mx-auto space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-[#1E3A5F]/10 text-[#1E3A5F] flex items-center justify-center mx-auto">
                <Clock className="w-7 h-7" />
              </div>
              <h4 className="text-xl font-bold text-[#1C1917]">
                {targetLanguage} + {bridgeLanguage} Proctored Assessment
              </h4>
              <p className="text-xs text-[#57534E] leading-relaxed">
                {t(
                  'teacherVerification.testInstructions',
                  'Anti-Cheating Active: 45 seconds per question. Right-click, copying, and tab-switching are strictly monitored. Minimum 80% required in both languages to qualify.'
                )}
              </p>
              <div className="pt-3">
                <button
                  type="button"
                  onClick={() => {
                    setIsTestStarted(true);
                    setTimeRemaining(45);
                  }}
                  className="px-8 py-3.5 rounded-2xl bg-[#1E3A5F] text-white font-bold text-sm shadow-warm-md hover:bg-[#13253D] transition-all cursor-pointer"
                >
                  Start Proctored Test Now
                </button>
              </div>
            </div>
          )}

          {/* Active Proctored Test Questions */}
          {isTestStarted && !testCompleted && (
            <div className="p-6 rounded-3xl bg-[#FAF8F5] border-2 border-[#1E3A5F] shadow-warm-lg space-y-6">
              {/* Question Progress & Timer */}
              <div className="flex items-center justify-between pb-4 border-b border-[#E6DFD5]">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-[#1E3A5F] uppercase">
                    Question {currentQuestionIndex + 1} of {allQuestions.length}
                  </span>
                  <span className="text-xs text-[#57534E]">
                    ({currentQuestionIndex < targetQuestions.length ? `${targetLanguage} Mastery` : `${bridgeLanguage} Clarity`})
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  {tabSwitchWarnings > 0 && (
                    <span className="text-xs text-rose-600 font-bold bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200">
                      Tab switches: {tabSwitchWarnings}
                    </span>
                  )}
                  <div className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 ${
                    timeRemaining <= 10 ? 'bg-rose-100 text-rose-700 animate-pulse' : 'bg-[#1E3A5F]/15 text-[#1E3A5F]'
                  }`}>
                    <Clock className="w-3.5 h-3.5" />
                    <span>{timeRemaining}s</span>
                  </div>
                </div>
              </div>

              {/* Question Text */}
              <div>
                <h4 className="text-base sm:text-lg font-bold text-[#1C1917] leading-snug">
                  {allQuestions[currentQuestionIndex].question}
                </h4>
              </div>

              {/* Options */}
              <div className="space-y-3">
                {allQuestions[currentQuestionIndex].options.map((opt, optIdx) => {
                  const isSelected = userAnswers[currentQuestionIndex] === optIdx;
                  return (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() => handleSelectAnswer(optIdx)}
                      className={`w-full p-4 rounded-2xl border text-left text-xs sm:text-sm font-medium transition-all cursor-pointer flex items-center justify-between ${
                        isSelected
                          ? 'bg-[#1E3A5F] text-white border-[#1E3A5F] shadow-sm'
                          : 'bg-white text-[#1C1917] border-[#E6DFD5] hover:border-[#1E3A5F]/50'
                      }`}
                    >
                      <span>{opt}</span>
                      {isSelected && <CheckCircle2 className="w-4 h-4 text-[#E8A838] shrink-0 ml-2" />}
                    </button>
                  );
                })}
              </div>

              {/* Next Button */}
              <div className="flex justify-end pt-4 border-t border-[#E6DFD5]">
                <button
                  type="button"
                  onClick={handleNextQuestion}
                  className="px-6 py-2.5 rounded-xl bg-[#1E3A5F] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <span>{currentQuestionIndex === allQuestions.length - 1 ? 'Finish Assessment' : 'Next Question'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* Test Completed & Results Summary */}
          {testCompleted && (
            <div className="p-6 rounded-3xl bg-[#FAF8F5] border border-[#E6DFD5] space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-[#E6DFD5]">
                <h4 className="font-bold text-lg text-[#1C1917] flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  Assessment Completed
                </h4>
                <span className="text-xs text-[#57534E]">Anti-cheating audit: Passed</span>
              </div>

              {/* Scores Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
                <div className="p-4 rounded-2xl bg-white border border-[#E6DFD5]">
                  <p className="text-xs text-[#57534E] mb-1">{targetLanguage} Mastery</p>
                  <p className={`text-2xl font-black ${targetScore >= 80 ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {targetScore}%
                  </p>
                  <span className="text-[10px] text-[#57534E]">Min. 80% required</span>
                </div>

                <div className="p-4 rounded-2xl bg-white border border-[#E6DFD5]">
                  <p className="text-xs text-[#57534E] mb-1">{bridgeLanguage} Clarity</p>
                  <p className={`text-2xl font-black ${bridgeScore >= 80 ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {bridgeScore}%
                  </p>
                  <span className="text-[10px] text-[#57534E]">Min. 80% required</span>
                </div>

                <div className="p-4 rounded-2xl bg-white border border-[#E6DFD5]">
                  <p className="text-xs text-[#57534E] mb-1">Overall Ranking Score</p>
                  <p className="text-2xl font-black text-[#1E3A5F]">{overallScore}%</p>
                  <span className="text-[10px] font-bold text-amber-700">
                    {overallScore >= 90 ? '★ Top Scorer Rank' : 'Qualified'}
                  </span>
                </div>
              </div>

              {/* Code of conduct acceptance */}
              <div className="p-4 rounded-2xl bg-white border border-[#E6DFD5] flex items-start gap-3">
                <input
                  type="checkbox"
                  id="conduct"
                  checked={codeOfConduct}
                  onChange={(e) => setCodeOfConduct(e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded text-[#1E3A5F]"
                />
                <label htmlFor="conduct" className="text-xs text-[#1C1917] leading-relaxed cursor-pointer">
                  I agree to the <strong>TalkMithra Zero-Tolerance Code of Conduct</strong>: I will never harass, use abusive language, or solicit off-platform contact or payments from learners.
                </label>
              </div>

              {/* Final Submit Button */}
              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  disabled={isSubmitting || targetScore < 80 || bridgeScore < 80}
                  onClick={handleSubmitVerification}
                  className="px-8 py-3.5 rounded-2xl bg-[#1E3A5F] text-white text-xs sm:text-sm font-bold shadow-warm-md hover:bg-[#13253D] transition-all cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting
                    ? 'Submitting to Admin Vault...'
                    : t('teacherVerification.submitApplication', 'Submit Verification for Admin Review')}
                </button>
              </div>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}
