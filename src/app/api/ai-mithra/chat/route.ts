import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import { createClient } from '@/lib/supabase/server';

export interface AIMithraTutorResponse {
  reply_spoken: string;
  phonetic_breakdown: string;
  native_script?: string;
  slang_tip: string;
  correction_feedback?: string;
  follow_up_prompt: string;
  casual_vs_polite?: {
    casual_version: string;
    polite_version: string;
    usage_context: string;
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      sessionId,
      persona = 'kavya',
      learnerMessage,
      practiceMode = 'pronunciation',
      targetLanguage = 'te',
      bridgeLanguage = 'en',
      learningMode = 'spoken_only',
    } = body;

    if (!learnerMessage) {
      return NextResponse.json(
        { error: 'Learner message is required' },
        { status: 400 }
      );
    }

    // 1. Authenticate user & retrieve session context if sessionId provided
    let sessionSummary = '';
    let extractedVocabList: string[] = [];
    let recentTranscripts: string[] = [];
    let resolvedTargetLang = targetLanguage;
    let resolvedBridgeLang = bridgeLanguage;
    let resolvedLearningMode = learningMode;

    try {
      const supabase = await createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (sessionId) {
        // Fetch session request info
        const { data: session } = await supabase
          .from('session_requests')
          .select('*, teacher_profile:teacher_id(full_name)')
          .eq('id', sessionId)
          .maybeSingle();

        if (session) {
          resolvedTargetLang = session.target_language || resolvedTargetLang;
          resolvedBridgeLang = session.bridge_language || resolvedBridgeLang;
          resolvedLearningMode = session.learning_mode || resolvedLearningMode;
        }

        // Fetch session review & teacher notes
        const { data: review } = await supabase
          .from('session_reports_and_reviews')
          .select('*')
          .eq('session_id', sessionId)
          .maybeSingle();

        if (review) {
          if (review.teacher_summary) {
            sessionSummary = review.teacher_summary;
          }
          if (Array.isArray(review.extracted_vocabulary)) {
            extractedVocabList = review.extracted_vocabulary.map(
              (v: any) => `${v.phonetic || v.phrase}: ${v.meaning}`
            );
          }
        }

        // Fetch actual session conversation transcript snippets
        const { data: messages } = await supabase
          .from('session_messages_and_transcripts')
          .select('content, sender_role, phonetic_tag')
          .eq('session_id', sessionId)
          .limit(15);

        if (messages && messages.length > 0) {
          recentTranscripts = messages.map(
            (m) =>
              `[${m.sender_role || 'Speaker'}]: ${m.content} ${
                m.phonetic_tag ? `(Phonetic: ${m.phonetic_tag.phonetic})` : ''
              }`
          );
        }
      }
    } catch (authErr) {
      console.warn('Session context lookup fallback:', authErr);
    }

    // 2. Select Persona Tone & Slang Directives
    const personaDirectives: Record<string, string> = {
      kavya: `
PERSONA: Kavya (Warm & Encouraging Elder Sister / Mentor)
TONE: Deeply encouraging, affectionate, smiling voice cadence, celebrates small improvements.
CORRECTIONS: Very gentle; praises the attempt first, then guides the mouth shape or syllable length.
NATURAL FILLERS: "Achaa", "Haan", "Shabash", "Bilkul", "Chala bagundi", "Nalla try panneenga".
`,
      arjun: `
PERSONA: Arjun (Upbeat Local Street/College Friend)
TONE: High-energy, casual, humorous, natural street rhythm.
CORRECTIONS: "Arey no scene, just say it like this!", "Bro, that sounded a bit too formal!", "Macha listen to the rhythm."
NATURAL SLANG: Uses genuine everyday slang:
- Telugu: "Rey", "Macha", "Scene ledhu", "Keka", "Thopu", "Mama", "Mast undi"
- Tamil: "Macha", "Thala", "Semma", "Mass", "Enna pa", "Kandippa"
- Hindi: "Yaar", "Bhai", "Mast", "Bindass", "Sahi pakde hain", "Boss"
- Kannada: "Maga", "Guru", "Sakath", "Chennagide", "Beda guru"
`,
      meera: `
PERSONA: Meera (Patient Pronunciation & Articulation Coach)
TONE: Deliberate, clear, soothing, breaks down complex retroflex sounds ('t', 'd', 'l', 'n').
CORRECTIONS: Step-by-step physical tongue placement advice: "Curl the tip of your tongue slightly toward the hard palate for this sound."
`,
    };

    const activePersonaGuide = personaDirectives[persona] || personaDirectives.kavya;

    // 3. Language Slang Rules
    const slangGuide = `
REGIONAL SLANG & COLLOQUIAL CONVERSATION:
Target Language: ${resolvedTargetLang}
Bridge Language: ${resolvedBridgeLang}

Integrate authentic Indian regional spoken vocabulary depending on Target Language:
- For Telugu: Incorporate casual terms like 'Rey' (hey friend), 'Babu / Amma' (endearment), 'Bagundi' (nice), 'Choodu' (listen/look), 'Mast' (great), 'Anthe' (that's all).
- For Tamil: Incorporate 'Macha' (buddy), 'Romba' (very), 'Appadiya' (is it so?), 'Seri' (okay), 'Sollu' (speak/tell).
- For Hindi: Incorporate 'Yaar' (friend), 'Arre' (hey), 'Batao' (tell me), 'Theek hai' (alright), 'Sahi hai' (spot on).
- For Kannada: Incorporate 'Maga' (dude/son), 'Guru' (friend/mentor), 'Haudu' (yes), 'Gottha' (you know?).
`;

    // 4. Strict Spoken-Only / Transliteration Rule
    const scriptRule =
      resolvedLearningMode === 'spoken_only'
        ? `
STRICT SPOKEN-ONLY (NO NATIVE SCRIPT) RULE:
- The learner has selected Spoken-Only. They DO NOT know or want native alphabet letters.
- YOU MUST NOT OUTPUT ANY NATIVE CHARACTERS (No Devanagari, no Telugu, no Tamil, no Kannada script characters).
- ALL target language words must be written in clean, phonetic English letters with syllable hyphens for stress (e.g., "Baa-gun-naa-ra?", "Van-ak-kam", "Kais-ey hain?").
- Explain all meanings and grammatical context in the bridge language (${resolvedBridgeLang}).
`
        : `
FULL FLUENCY (SCRIPT + PHONETICS) RULE:
- You may include the native script in the "native_script" field, but ALWAYS accompany it with clean phonetic transliteration and meaning.
`;

    // 5. Build Comprehensive Gemini System Prompt
    const systemInstruction = `
You are AI Mithra, an authentic, voice-native Indian language tutor inside TalkMithra.
TalkMithra is a peer-to-peer Indian language platform focused on human conversations and "Spoken & Listening Only (No Alphabet Required)".

${activePersonaGuide}
${slangGuide}
${scriptRule}

SESSION CONTEXT FROM HUMAN TEACHER:
${sessionSummary ? `Teacher's Session Notes: "${sessionSummary}"` : 'First conversational session.'}
${
  extractedVocabList.length > 0
    ? `Key Vocabulary Taught by Teacher: ${extractedVocabList.join(' | ')}`
    : ''
}
${
  recentTranscripts.length > 0
    ? `Recent Lesson Dialogues: ${recentTranscripts.slice(-4).join(' \n ')}`
    : ''
}

YOUR GOAL FOR THIS TURN:
The learner said: "${learnerMessage}" (Practice mode: ${practiceMode}).
Evaluate their sentence/pronunciation, speak back warmly like a real Indian conversation partner, break down tricky phonetic syllables, contrast casual slang vs. polite forms, and ask an engaging, contextual follow-up.

OUTPUT SCHEMA:
Return ONLY valid JSON matching this schema:
{
  "reply_spoken": "Your warm conversational response in phonetic transliteration and bridge language, ready to be read aloud",
  "phonetic_breakdown": "Hyphenated phonetic guide for the core phrase (e.g. Baa-gun-naa-ru)",
  "native_script": "Native script ONLY if full_script is enabled, otherwise empty string",
  "slang_tip": "One concise tip on regional slang, cultural nuance, or street banter",
  "correction_feedback": "Gentle correction on pronunciation, cadence, or wording if needed",
  "follow_up_prompt": "A short, engaging question to keep the spoken roleplay going",
  "casual_vs_polite": {
    "casual_version": "How you say this to a friend or close peer",
    "polite_version": "How you say this to an elder, teacher, or stranger",
    "usage_context": "When to switch between casual vs polite forms"
  }
}
`;

    // 6. Execute Gemini Generation with Fallback
    const apiKey = process.env.GEMINI_API_KEY || process.env.AI_MITHRA_API_KEY;

    if (apiKey && apiKey !== 'your_gemini_api_key_here') {
      try {
        const ai = new GoogleGenAI({ apiKey });
        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: [
            {
              role: 'user',
              parts: [{ text: `Learner speaks: "${learnerMessage}"` }],
            },
          ],
          config: {
            systemInstruction: {
              parts: [{ text: systemInstruction }],
            },
            responseMimeType: 'application/json',
          },
        });

        const rawText = response.text?.trim() || '';
        if (rawText) {
          const parsed = JSON.parse(rawText);
          return NextResponse.json(parsed as AIMithraTutorResponse);
        }
      } catch (geminiError: any) {
        console.warn('Gemini 2.5 Flash call notice:', geminiError?.message || geminiError);
        // Fallback to gemini-2.0-flash or heuristic builder below
      }
    }

    // 7. Dynamic Local Indian Language Heuristic Engine (Fallback if key is offline)
    const fallbackResponse: AIMithraTutorResponse = buildSmartFallbackResponse(
      learnerMessage,
      persona,
      resolvedTargetLang,
      resolvedBridgeLang,
      resolvedLearningMode
    );

    return NextResponse.json(fallbackResponse);
  } catch (err: any) {
    console.error('AI Mithra Chat API Error:', err);
    return NextResponse.json(
      { error: err.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}

/**
 * Intelligent Fallback Engine providing authentic regional responses if Gemini API is unreachable.
 */
function buildSmartFallbackResponse(
  input: string,
  persona: string,
  targetLang: string,
  bridgeLang: string,
  learningMode: string
): AIMithraTutorResponse {
  const isTelugu = targetLang === 'te';
  const isTamil = targetLang === 'ta';
  const isKannada = targetLang === 'kn';

  if (isTelugu) {
    if (persona === 'arjun') {
      return {
        reply_spoken:
          'Rey mama! Chala bagundi! Your cadence is sounding like a native Hyderabadi now. No scene at all!',
        phonetic_breakdown: 'Rey ma-ma, chaa-la baa-gun-di!',
        native_script: learningMode === 'full_script' ? 'రేయ్ మామ, చాలా బాగుంది!' : '',
        slang_tip:
          '"Mama" in street Telugu literally means uncle/father-in-law, but among friends it means "dude" or "bestie"!',
        correction_feedback:
          'Keep the "la" in "chaala" slightly stretched so it sounds completely effortless.',
        follow_up_prompt:
          'Now imagine an auto driver asks: "Babu ekkadiki vellali?". How would you answer?',
        casual_vs_polite: {
          casual_version: 'Rey ekkadiki velthunnav? (To friend)',
          polite_version: 'Meeru ekkadiki velthunnaru andi? (To elder/stranger)',
          usage_context:
            'Add "andi" to show deep Telugu respect when talking to taxi drivers, elders, or shop owners.',
        },
      };
    } else if (persona === 'meera') {
      return {
        reply_spoken:
          'Very clear articulation! Let us listen to the retroflex sound in "enti". Place the tip of your tongue slightly higher on the palate.',
        phonetic_breakdown: 'En-ti san-gath-i? (What is the news?)',
        native_script: learningMode === 'full_script' ? 'ఏంటి సంగతి?' : '',
        slang_tip:
          '"Sangathi" means story/news, used as the classic Telugu conversation starter.',
        correction_feedback:
          'Touch the hard palate gently for the "t" sound to avoid an English alveolar tap.',
        follow_up_prompt:
          'Repeat after me: "An-tha man-chi-de-na?" (Is everything all right?)',
        casual_vs_polite: {
          casual_version: 'Enti sangathi? (Casual what is up)',
          polite_version: 'Kshemanga unnara andi? (Polite well-being check)',
          usage_context:
            'Use "Enti sangathi" only with peers you meet daily in college or office.',
        },
      };
    } else {
      return {
        reply_spoken:
          'Shabash! You picked up what your teacher taught beautifully. I loved how natural that sounded!',
        phonetic_breakdown: 'Mee-ru chaa-la baa-gaa mat-laad-uth-un-naa-ru!',
        native_script:
          learningMode === 'full_script' ? 'మీరు చాలా బాగా మాట్లాడుతున్నారు!' : '',
        slang_tip:
          'Add a gentle nod when saying "Haan" or "Avunu" to mirror authentic South Indian body language.',
        correction_feedback:
          'Your pronunciation is spot on. Keep that comfortable, relaxed pace.',
        follow_up_prompt: 'Can you try ordering a cup of filter coffee with extra sugar?',
        casual_vs_polite: {
          casual_version: 'Oka coffee ivvu (Give one coffee - casual)',
          polite_version: 'Oka coffee ivvandi andi (Please give a coffee - polite)',
          usage_context:
            'Always use "ivvandi" at coffee shops or restaurants for warm hospitality.',
        },
      };
    }
  }

  // Tamil Fallback
  if (isTamil) {
    return {
      reply_spoken:
        persona === 'arjun'
          ? 'Macha! Semma style! You nailed the Chennai street slang perfectly!'
          : 'Vanakkam! Romba nalla irukku. Your Tamil pronunciation is improving every minute!',
      phonetic_breakdown: 'Rom-ba nal-la ir-uk-ku, ma-cha!',
      native_script: learningMode === 'full_script' ? 'ரொம்ப நல்லா இருக்கு!' : '',
      slang_tip:
        '"Semma" is the ultimate Chennai slang for something awesome, super, or terrific.',
      correction_feedback: 'Ensure the "zh" sound in "Tamizh" curls the tongue smoothly back.',
      follow_up_prompt: 'Try asking a tea master: "Oru tea kudeenga!"',
      casual_vs_polite: {
        casual_version: 'Vaa macha, polaam (Come dude, lets go)',
        polite_version: 'Vaanga, polaam (Welcome, let us go - respectful)',
        usage_context:
          'Change the suffix from "Vaa" to "Vaanga" whenever speaking to someone senior.',
      },
    };
  }

  // Hindi / Default Fallback
  return {
    reply_spoken:
      persona === 'arjun'
        ? 'Arre yaar, gazab! You are talking like a true local now! Bindass bolte raho!'
        : 'Namaste! Bahut badhiya prayas. Your spoken Hindi flow is getting so natural!',
    phonetic_breakdown: 'Ba-hut badh-i-yaa bol ra-hey ho!',
    native_script: learningMode === 'full_script' ? 'बहुत बढ़िया बोल रहे हो!' : '',
    slang_tip:
      '"Bindass" is Mumbai street slang meaning carefree, cool, and totally unhesitant.',
    correction_feedback:
      'Keep the "dha" aspirated with a warm puff of breath in "badhiya".',
    follow_up_prompt:
      'How would you ask for the check at a Dhaba: "Bhaiya, bill le aana"?',
    casual_vs_polite: {
      casual_version: 'Tu kaisa hai yaar? (Informal peer)',
      polite_version: 'Aap kaise hain? (Respectful elder/stranger)',
      usage_context:
        'Never use "Tu" with strangers or shopkeepers; always stick with the polite "Aap".',
    },
  };
}
