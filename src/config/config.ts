import * as dotenv from 'dotenv';
import * as path from 'path';

// Load environment variables
dotenv.config();

export interface BotConfig {
  botName: string;
  botPrefix: string;
  sessionName: string;
  logLevel: string;
  logFile: string;
  adminNumbers: string[];
  enableLogging: boolean;
  enableAutoRead: boolean;
  enableTypingIndicator: boolean;
  templatesDir: string;
}

class Config {
  private config: BotConfig;

  constructor() {
    this.config = {
      botName: process.env.BOT_NAME || 'WhatsApp Template Bot',
      botPrefix: process.env.BOT_PREFIX || '!',
      sessionName: process.env.SESSION_NAME || 'whatsapp-session',
      logLevel: process.env.LOG_LEVEL || 'info',
      logFile: process.env.LOG_FILE || 'logs/bot.log',
      adminNumbers: this.parseAdminNumbers(process.env.ADMIN_NUMBERS || ''),
      enableLogging: process.env.ENABLE_LOGGING === 'true',
      enableAutoRead: process.env.ENABLE_AUTO_READ === 'true',
      enableTypingIndicator: process.env.ENABLE_TYPING_INDICATOR !== 'false',
      templatesDir: process.env.TEMPLATES_DIR || './templates',
    };
  }

  private parseAdminNumbers(adminNumbersStr: string): string[] {
    if (!adminNumbersStr) return [];
    return adminNumbersStr
      .split(',')
      .map(num => num.trim())
      .filter(num => num.length > 0);
  }

  public get(): BotConfig {
    return this.config;
  }

  public isAdmin(phoneNumber: string): boolean {
    const cleanNumber = phoneNumber.replace(/[^\d]/g, '');
    return this.config.adminNumbers.some(adminNum =>
      cleanNumber.includes(adminNum) || adminNum.includes(cleanNumber)
    );
  }
}

export default new Config();
