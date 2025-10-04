import { GoogleGenAI } from "@google/genai";

interface ApiKeyStatus {
  key: string;
  index: number;
  isActive: boolean;
  failureCount: number;
  lastUsed: Date | null;
  rateLimitResetTime: Date | null;
}

class ApiKeyRotationManager {
  private apiKeys: ApiKeyStatus[] = [];
  private currentIndex: number = 0;
  private readonly MAX_FAILURES = 3;
  private readonly RATE_LIMIT_COOLDOWN = 60000; // 1 minute

  constructor() {
    this.initializeKeys();
  }

  private initializeKeys() {
    const keys: string[] = [];
    
    for (let i = 1; i <= 10; i++) {
      const key = process.env[`GEMINI_API_KEY_${i}`] || process.env[`GEMINI_API_KEY${i}`];
      if (key) {
        keys.push(key);
      }
    }
    
    const fallbackKey = process.env.GEMINI_API_KEY;
    if (fallbackKey && !keys.includes(fallbackKey)) {
      keys.unshift(fallbackKey);
    }

    if (keys.length === 0) {
      console.warn("⚠️  WARNING: No GEMINI_API_KEY found. AI automation features will be disabled.");
      console.warn("⚠️  To enable AI features, add GEMINI_API_KEY to your environment variables.");
      console.warn("⚠️  Get your API key from: https://aistudio.google.com/app/apikey");
      return;
    }

    this.apiKeys = keys.map((key, index) => ({
      key,
      index,
      isActive: true,
      failureCount: 0,
      lastUsed: null,
      rateLimitResetTime: null,
    }));

    console.log(`✓ Initialized API key rotation with ${this.apiKeys.length} keys`);
  }

  private getNextAvailableKey(): ApiKeyStatus | null {
    const now = new Date();
    
    const availableKeys = this.apiKeys.filter(keyStatus => {
      if (!keyStatus.isActive && keyStatus.failureCount >= this.MAX_FAILURES) {
        return false;
      }
      
      if (keyStatus.rateLimitResetTime && keyStatus.rateLimitResetTime > now) {
        return false;
      }
      
      return true;
    });

    if (availableKeys.length === 0) {
      return null;
    }

    const keyStatus = availableKeys[this.currentIndex % availableKeys.length];
    this.currentIndex = (this.currentIndex + 1) % availableKeys.length;
    
    return keyStatus;
  }

  getClient(): { client: GoogleGenAI; keyIndex: number } {
    if (this.apiKeys.length === 0) {
      throw new Error("GEMINI_API_KEY not configured. Please add your Gemini API key to enable AI features. Get one at: https://aistudio.google.com/app/apikey");
    }

    const keyStatus = this.getNextAvailableKey();
    
    if (!keyStatus) {
      this.resetAllKeys();
      const resetKey = this.getNextAvailableKey();
      if (!resetKey) {
        throw new Error("All API keys are exhausted. Please check your rate limits or add more keys.");
      }
      return { 
        client: new GoogleGenAI({ apiKey: resetKey.key }), 
        keyIndex: resetKey.index 
      };
    }

    keyStatus.lastUsed = new Date();
    return { 
      client: new GoogleGenAI({ apiKey: keyStatus.key }), 
      keyIndex: keyStatus.index 
    };
  }

  handleError(keyIndex: number, error: any) {
    const keyStatus = this.apiKeys[keyIndex];
    if (!keyStatus) return;

    const errorMessage = error?.message || error?.toString() || '';
    
    if (errorMessage.includes('429') || 
        errorMessage.includes('rate limit') || 
        errorMessage.includes('quota')) {
      console.warn(`Rate limit hit for API key ${keyIndex + 1}, rotating...`);
      keyStatus.failureCount++;
      keyStatus.rateLimitResetTime = new Date(Date.now() + this.RATE_LIMIT_COOLDOWN);
      
      if (keyStatus.failureCount >= this.MAX_FAILURES) {
        keyStatus.isActive = false;
        console.error(`API key ${keyIndex + 1} deactivated after ${this.MAX_FAILURES} failures`);
      }
    } else if (errorMessage.includes('401') || 
               errorMessage.includes('invalid') || 
               errorMessage.includes('API key')) {
      console.error(`Invalid API key ${keyIndex + 1}, deactivating...`);
      keyStatus.isActive = false;
      keyStatus.failureCount = this.MAX_FAILURES;
    } else {
      keyStatus.failureCount++;
    }
  }

  handleSuccess(keyIndex: number) {
    const keyStatus = this.apiKeys[keyIndex];
    if (keyStatus && keyStatus.failureCount > 0) {
      keyStatus.failureCount = Math.max(0, keyStatus.failureCount - 1);
    }
  }

  private resetAllKeys() {
    console.log("Resetting all API keys due to exhaustion...");
    this.apiKeys.forEach(keyStatus => {
      keyStatus.failureCount = 0;
      keyStatus.isActive = true;
      keyStatus.rateLimitResetTime = null;
    });
  }

  getStatus() {
    return {
      totalKeys: this.apiKeys.length,
      activeKeys: this.apiKeys.filter(k => k.isActive).length,
      keys: this.apiKeys.map(k => ({
        index: k.index + 1,
        isActive: k.isActive,
        failureCount: k.failureCount,
        lastUsed: k.lastUsed,
        rateLimitResetTime: k.rateLimitResetTime,
      })),
    };
  }
}

export const apiKeyManager = new ApiKeyRotationManager();
