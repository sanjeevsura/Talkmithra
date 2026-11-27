/**
 * AI Mithra Voice Practice Companion Service
 * Grounded strictly in the live human session transcript and teacher notes.
 */

import { SessionMessage, ExtractedVocabularyItem } from '@/types/database.types';

export interface AIPersonaConfig {
  id: 'kavya' | 'arjun' | 'meera';
  name: string;
  title: string;
  description: string;
  gender: 'female' | 'male';
  rate: number;
  pitch: number;
  speechVoicePattern: RegExp;
  greetingPrompt: string;
}

export const AI_PERSONAS: Record<'kavya' | 'arjun' | 'meera', AIPersonaConfig> = {
  kavya: {
    id: 'kavya',
    name: 'Kavya',
    title: 'Warm & Encouraging Mentor',
    description: 'Speaks with warm cadence, celebrates small wins, and guides rhythm gently like an elder sister.',
    gender: 'female',
    rate: 0.95,
    pitch: 1.05,
    speechVoicePattern: /(Google.*Hindi|Google.*India|Microsoft.*Heera|Zira|Samantha|Natural|en-IN|hi-IN)/i,
    greetingPrompt: 'Namaste! I am Kavya. I reviewed your lesson today and picked the best spoken phrases for us to practice together. Ready?',
  },
  arjun: {
    id: 'arjun',
    name: 'Arjun',
    title: 'Friendly Local Peer',
    description: 'Upbeat conversational style focused on everyday banter, street slang, and natural college/local cadence.',
    gender: 'male',
    rate: 1.05,
    pitch: 0.98,
    speechVoicePattern: /(Google.*India|Microsoft.*Ravi|David|Alex|Natural|en-IN)/i,
    greetingPrompt: 'Hey there! Arjun here. Let us drill the slang and conversational idioms you practiced with your teacher. Let’s jump in!',
  },
  meera: {
    id: 'meera',
    name: 'Meera',
    title: 'Slow & Patient Pronunciation Guide',
    description: 'Articulates every phonetic syllable clearly at an unhurried, comfortable pace for spoken learners.',
    gender: 'female',
    rate: 0.85,
    pitch: 1.0,
    speechVoicePattern: /(Google.*Hindi|Google.*India|Microsoft.*Kalpana|Victoria|Natural|hi-IN|en-IN)/i,
    greetingPrompt: 'Vanakkam! I am Meera. We will take our time with each syllable. No rush, no alphabet to memorize—just pure sound.',
  },
};

export interface PracticeExercise {
  id: string;
  phraseNative: string;
  phoneticPronunciation: string;
  meaning: string;
  slangNuance?: string;
  exercisePrompt: string;
  mode: 'pronunciation' | 'drill' | 'roleplay';
}

export interface PronunciationScoreResult {
  score: number; // 0 - 100
  feedback: string;
  isAccurate: boolean;
  phoneticMatchConfidence: string;
}

export class AIMithraService {
  /**
   * Builds custom practice exercises from real session transcripts and vocabulary items.
   */
  public static generateExercises(
    messages: SessionMessage[],
    vocabItems: ExtractedVocabularyItem[]
  ): PracticeExercise[] {
    const exercises: PracticeExercise[] = [];

    // 1. Convert extracted teacher vocabulary items into exercises
    if (vocabItems && vocabItems.length > 0) {
      vocabItems.forEach((v, idx) => {
        exercises.push({
          id: `vocab-${idx}-${v.phonetic}`,
          phraseNative: v.phrase,
          phoneticPronunciation: v.phonetic,
          meaning: v.meaning,
          slangNuance: v.nuance || 'Used in daily casual conversations.',
          exercisePrompt: `Repeat the phonetic phrase: "${v.phonetic}" (${v.meaning})`,
          mode: 'pronunciation',
        });
      });
    }

    // 2. Extract phonetic tags from session chat messages if available
    const phoneticMessages = messages.filter((m) => m.phonetic_tag);
    phoneticMessages.forEach((m, idx) => {
      const tag = m.phonetic_tag!;
      if (!exercises.some((e) => e.phoneticPronunciation === tag.phonetic)) {
        exercises.push({
          id: `msg-${idx}-${tag.phonetic}`,
          phraseNative: tag.native,
          phoneticPronunciation: tag.phonetic,
          meaning: tag.meaning,
          slangNuance: tag.slangNote || 'Highlighted during live session.',
          exercisePrompt: `Practice pronunciation: "${tag.phonetic}"`,
          mode: idx % 2 === 0 ? 'drill' : 'pronunciation',
        });
      }
    });

    // 3. Fallback defaults if session was purely audio without typed tags
    if (exercises.length === 0) {
      exercises.push(
        {
          id: 'def-1',
          phraseNative: 'బాగున్నారా? / आप कैसे हैं? / எப்படி இருக்கிறீர்கள்?',
          phoneticPronunciation: 'Baagunnara? / Aap kaise hain? / Eppadi irukeenga?',
          meaning: 'How are you? (Polite & Friendly)',
          slangNuance: 'Universal greeting used when meeting a colleague or neighbor.',
          exercisePrompt: 'Say this greeting naturally with a warm cadence.',
          mode: 'pronunciation',
        },
        {
          id: 'def-2',
          phraseNative: 'చాలా ధన్యవాదాలు / बहुत बहुत धन्यवाद / ரொம்ப நன்றி',
          phoneticPronunciation: 'Chala Dhanyavadalu / Bahut Dhanyavaad / Romba Nandri',
          meaning: 'Thank you very much',
          slangNuance: 'Expresses genuine gratitude in daily life.',
          exercisePrompt: 'Express sincere thanks to someone who helped you.',
          mode: 'drill',
        },
        {
          id: 'def-3',
          phraseNative: 'మళ్ళీ కలుద్దాం / फिर मिलेंगे / அப்புறம் பாக்கலாம்',
          phoneticPronunciation: 'Malli Kaluddham / Phir Milenge / Appuram Paakkalaam',
          meaning: 'See you again soon!',
          slangNuance: 'Casual closing phrase among friends.',
          exercisePrompt: 'Conclude a friendly chat using this closing phrase.',
          mode: 'roleplay',
        }
      );
    }

    return exercises;
  }

  /**
   * Compares learner spoken input against target phonetic transcription.
   * Tolerates phonetic spelling variations in English letters.
   */
  public static evaluateSpokenMatch(
    targetPhonetic: string,
    spokenText: string
  ): PronunciationScoreResult {
    const cleanTarget = targetPhonetic.toLowerCase().replace(/[^a-z0-9\s]/g, '').trim();
    const cleanSpoken = spokenText.toLowerCase().replace(/[^a-z0-9\s]/g, '').trim();

    if (!cleanSpoken) {
      return {
        score: 0,
        feedback: 'No voice detected. Please hold the mic and speak clearly.',
        isAccurate: false,
        phoneticMatchConfidence: 'None',
      };
    }

    // Levenshtein distance similarity calculation
    const distance = this.levenshteinDistance(cleanTarget, cleanSpoken);
    const maxLength = Math.max(cleanTarget.length, cleanSpoken.length);
    const similarity = maxLength === 0 ? 1 : (maxLength - distance) / maxLength;
    const score = Math.round(similarity * 100);

    if (score >= 75) {
      return {
        score: Math.min(100, score + 10),
        feedback: 'Superb! Your accent and syllable rhythm sound completely natural.',
        isAccurate: true,
        phoneticMatchConfidence: 'High (Native Cadence)',
      };
    } else if (score >= 45) {
      return {
        score,
        feedback: 'Good attempt! Focus on the vowel elongation and speak slightly slower.',
        isAccurate: false,
        phoneticMatchConfidence: 'Moderate',
      };
    } else {
      return {
        score: Math.max(25, score),
        feedback: 'Let us try once more together. Listen to the AI prompt again and mimic the ending pitch.',
        isAccurate: false,
        phoneticMatchConfidence: 'Low',
      };
    }
  }

  private static levenshteinDistance(s1: string, s2: string): number {
    const m = s1.length;
    const n = s2.length;
    const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));

    for (let i = 0; i <= m; i++) dp[i][0] = i;
    for (let j = 0; j <= n; j++) dp[0][j] = j;

    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        if (s1[i - 1] === s2[j - 1]) {
          dp[i][j] = dp[i - 1][j - 1];
        } else {
          dp[i][j] = 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
        }
      }
    }

    return dp[m][n];
  }

  /**
   * Speaks aloud using Web Speech API with authentic Indian voice selection and persona tuning.
   */
  public static speakWithPersona(
    text: string,
    personaId: 'kavya' | 'arjun' | 'meera',
    targetLang?: string,
    onEnd?: () => void
  ): SpeechSynthesisUtterance | null {
    if (typeof window === 'undefined' || !window.speechSynthesis) return null;

    window.speechSynthesis.cancel(); // Stop any pending speech

    const persona = AI_PERSONAS[personaId] || AI_PERSONAS.kavya;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = persona.rate;
    utterance.pitch = persona.pitch;

    const voices = window.speechSynthesis.getVoices();

    // 1. Look for region-specific voice matching target language or Indian English
    let matchedVoice = null;
    if (targetLang) {
      const langPrefix = targetLang.toLowerCase();
      matchedVoice = voices.find(
        (v) =>
          v.lang.toLowerCase().startsWith(langPrefix) ||
          v.lang.toLowerCase().replace('_', '-').startsWith(`${langPrefix}-in`)
      );
    }

    // 2. If no target language voice, prioritize Indian English / Hindi voices (for natural desi cadence)
    if (!matchedVoice) {
      matchedVoice = voices.find(
        (v) =>
          v.lang.toLowerCase().includes('en-in') ||
          v.lang.toLowerCase().includes('hi-in') ||
          v.name.toLowerCase().includes('india') ||
          v.name.toLowerCase().includes('hindi')
      );
    }

    // 3. Fallback to persona pattern
    if (!matchedVoice) {
      matchedVoice = voices.find((v) => persona.speechVoicePattern.test(v.name));
    }

    if (matchedVoice) {
      utterance.voice = matchedVoice;
    }

    if (onEnd) {
      utterance.onend = onEnd;
      utterance.onerror = () => onEnd();
    }

    window.speechSynthesis.speak(utterance);
    return utterance;
  }

  /**
   * Calls the secure Gemini AI Tutor endpoint (/api/ai-mithra/chat)
   */
  public static async requestGeminiTutorChat(payload: {
    sessionId: string;
    persona: 'kavya' | 'arjun' | 'meera';
    learnerMessage: string;
    practiceMode?: string;
    targetLanguage?: string;
    bridgeLanguage?: string;
    learningMode?: string;
  }) {
    const res = await fetch('/api/ai-mithra/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      throw new Error(`Gemini Tutor error: ${res.statusText}`);
    }

    return await res.json();
  }
}
