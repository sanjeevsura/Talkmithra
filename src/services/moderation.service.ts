/**
 * TalkMithra Safety Shield & Content Moderation Service
 * Detects abusive, derogatory, harassment, or unsafe language
 * across English and Indian languages (native scripts + phonetic transliterations).
 */

export interface ModerationResult {
  isAbusive: boolean;
  reason?: string;
  severity?: 'low' | 'medium' | 'high';
  flaggedTerms?: string[];
  cleanText?: string;
}

// Multi-language offensive patterns (Native script + Transliterated spellings)
const BANNED_PATTERNS: Array<{ pattern: RegExp; reason: string; severity: 'low' | 'medium' | 'high' }> = [
  // English common profanities & harassment
  { pattern: /\b(bitch|bastard|asshole|idiot|stupid|fuck|shit|cunt|slut|whore)\b/i, reason: 'Offensive English term', severity: 'medium' },
  { pattern: /\b(kill yourself|die|rape|harass|hate you)\b/i, reason: 'Severe harassment / threat', severity: 'high' },
  
  // Hindi (Devanagari + Hinglish transliterations)
  { pattern: /\b(kutta|kamine|harami|bhenchod|madarchod|chutiya|saala|gandu|bhadwe)\b/i, reason: 'Abusive Hindi/Hinglish term', severity: 'high' },
  { pattern: /(कुत्ता|कमीने|हरामी|मादरचोद|बहनचोद|चूतिया|साला|गांडू)/i, reason: 'Abusive Hindi Devanagari term', severity: 'high' },

  // Telugu (Telugu script + Tenglish transliterations)
  { pattern: /\b(lanja|donga|naa kodaka|boku|vedhava|chetha|dobbey|munda)\b/i, reason: 'Abusive Telugu/Tenglish term', severity: 'high' },
  { pattern: /(లంజ|వెధవ|చెత్త|దొంగ|బోకు|దొబ్బేయ్|ముండ)/i, reason: 'Abusive Telugu script term', severity: 'high' },

  // Tamil (Tamil script + Tanglish transliterations)
  { pattern: /\b(thevidiya|naaye|punda|kirukku|porukki|kalla|baadu)\b/i, reason: 'Abusive Tamil/Tanglish term', severity: 'high' },
  { pattern: /(தேவிடியா|நாயே|புண்ட|கிறுக்கன்|பொறுக்கி|பாடு)/i, reason: 'Abusive Tamil script term', severity: 'high' },

  // Kannada (Kannada script + Kanglish transliterations)
  { pattern: /\b(sule|ninamman|huccha|naayi|boda|thika)\b/i, reason: 'Abusive Kannada/Kanglish term', severity: 'high' },
  { pattern: /(ಸೂಳೆ|ನಿನ್ನಮ್ಮನ್|ಹುಚ್ಚ|ನಾಯಿ|ಬೋಳ|ತಿಕ್ಕ)/i, reason: 'Abusive Kannada script term', severity: 'high' },

  // Off-platform solicitation scams / aggressive spam
  { pattern: /(call me on whatsapp|send nudes|pay outside|wire money|give bank details)/i, reason: 'Off-platform risk / solicitation', severity: 'medium' },
];

export class ModerationService {
  /**
   * Scans text content for safety violations.
   */
  public static scan(text: string): ModerationResult {
    if (!text || text.trim().length === 0) {
      return { isAbusive: false, cleanText: text };
    }

    const flagged: string[] = [];
    let highestSeverity: 'low' | 'medium' | 'high' = 'low';
    let primaryReason = '';

    for (const rule of BANNED_PATTERNS) {
      const match = text.match(rule.pattern);
      if (match) {
        flagged.push(match[0]);
        primaryReason = rule.reason;
        if (rule.severity === 'high') {
          highestSeverity = 'high';
        } else if (rule.severity === 'medium' && highestSeverity !== 'high') {
          highestSeverity = 'medium';
        }
      }
    }

    if (flagged.length > 0) {
      // Create a masked version of the text
      let masked = text;
      for (const term of flagged) {
        const stars = '*'.repeat(term.length);
        masked = masked.replace(new RegExp(term, 'gi'), stars);
      }

      return {
        isAbusive: true,
        reason: primaryReason,
        severity: highestSeverity,
        flaggedTerms: flagged,
        cleanText: masked,
      };
    }

    return {
      isAbusive: false,
      cleanText: text,
    };
  }

  /**
   * Checks if message should be completely blocked from reaching the room chat.
   */
  public static shouldBlock(text: string): boolean {
    const result = this.scan(text);
    return result.isAbusive && result.severity === 'high';
  }
}
