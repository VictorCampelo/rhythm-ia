import { getContentModerationRulesCollection } from '../database/collections';
import { ContentModerationRule } from '../types/collections';

export class ContentModerationService {
  // Common profanity patterns in Portuguese and English
  private static readonly DEFAULT_PROFANITY_PATTERNS = [
    // Portuguese profanity
    /\b(porra|merda|caralho|puta|fdp|cu|buceta|cacete|desgraça|inferno|diabo)\b/gi,
    // English profanity
    /\b(fuck|shit|damn|bitch|ass|hell|crap|stupid|idiot|moron)\b/gi,
    // Spam patterns
    /(.)\1{4,}/g, // Repeated characters (aaaaa)
    /\b(buy|sell|cheap|free|click|visit|www\.|http|\.com)\b/gi,
    // Inappropriate content
    /\b(hack|cheat|bot|exploit|script)\b/gi,
  ];

  private static readonly SPAM_PATTERNS = [
    /(.)\1{5,}/g, // 5+ repeated characters
    /\b(COMPRE|VENDA|GRÁTIS|CLIQUE|VISITE|PROMOÇÃO)\b/gi,
    /[A-Z]{10,}/, // All caps words longer than 10 chars
  ];

  static async moderateContent(content: string): Promise<{
    isAllowed: boolean;
    reason?: string;
    severity: 'low' | 'medium' | 'high';
    action: 'allow' | 'flag' | 'block';
  }> {
    const trimmedContent = content.trim();

    // Check for empty or too short content
    if (trimmedContent.length < 2) {
      return {
        isAllowed: false,
        reason: 'Conteúdo muito curto',
        severity: 'low',
        action: 'block',
      };
    }

    // Check for too long content
    if (trimmedContent.length > 500) {
      return {
        isAllowed: false,
        reason: 'Conteúdo muito longo',
        severity: 'medium',
        action: 'block',
      };
    }

    // Check against default profanity patterns
    for (const pattern of this.DEFAULT_PROFANITY_PATTERNS) {
      if (pattern.test(trimmedContent)) {
        return {
          isAllowed: false,
          reason: 'Linguagem inapropriada detectada',
          severity: 'high',
          action: 'block',
        };
      }
    }

    // Check for spam patterns
    for (const pattern of this.SPAM_PATTERNS) {
      if (pattern.test(trimmedContent)) {
        return {
          isAllowed: false,
          reason: 'Possível spam detectado',
          severity: 'medium',
          action: 'flag',
        };
      }
    }

    // Check against custom moderation rules from database
    try {
      const rulesCollection = await getContentModerationRulesCollection();
      const activeRules = await rulesCollection
        .find({ isActive: true })
        .toArray();

      for (const rule of activeRules) {
        const regex = new RegExp(rule.pattern, 'gi');
        if (regex.test(trimmedContent)) {
          return {
            isAllowed: rule.action !== 'block' && rule.action !== 'auto_delete',
            reason: `Violação de regra: ${rule.type}`,
            severity: rule.severity,
            action: rule.action === 'auto_delete' ? 'block' : rule.action,
          };
        }
      }
    } catch (error) {
      console.error('Error checking custom moderation rules:', error);
    }

    return {
      isAllowed: true,
      severity: 'low',
      action: 'allow',
    };
  }

  static async addModerationRule(
    rule: Omit<ContentModerationRule, 'id' | 'createdAt'>
  ): Promise<ContentModerationRule> {
    const rulesCollection = await getContentModerationRulesCollection();

    const newRule: ContentModerationRule = {
      id: `rule-${Date.now()}`,
      ...rule,
      createdAt: new Date(),
    };

    await rulesCollection.insertOne(newRule);
    return newRule;
  }

  static async getModerationRules(): Promise<ContentModerationRule[]> {
    const rulesCollection = await getContentModerationRulesCollection();
    return await rulesCollection.find({ isActive: true }).toArray();
  }

  static async updateModerationRule(
    ruleId: string,
    updates: Partial<ContentModerationRule>
  ): Promise<boolean> {
    const rulesCollection = await getContentModerationRulesCollection();
    const result = await rulesCollection.updateOne(
      { id: ruleId },
      { $set: updates }
    );
    return result.modifiedCount > 0;
  }

  static async deleteModerationRule(ruleId: string): Promise<boolean> {
    const rulesCollection = await getContentModerationRulesCollection();
    const result = await rulesCollection.updateOne(
      { id: ruleId },
      { $set: { isActive: false } }
    );
    return result.modifiedCount > 0;
  }

  static sanitizeContent(content: string): string {
    return content
      .trim()
      .replace(/\s+/g, ' ') // Replace multiple spaces with single space
      .substring(0, 500); // Limit length
  }
}
