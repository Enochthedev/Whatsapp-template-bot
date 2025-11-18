import { Client, LocalAuth, Message } from 'whatsapp-web.js';
import qrcode from 'qrcode-terminal';
import logger from '../utils/logger';
import config from '../config/config';
import { MessageHandler } from './messageHandler';

export class WhatsAppBot {
  private client: Client;
  private messageHandler: MessageHandler;
  private isReady: boolean = false;

  constructor() {
    const botConfig = config.get();

    this.client = new Client({
      authStrategy: new LocalAuth({
        clientId: botConfig.sessionName,
      }),
      puppeteer: {
        headless: true,
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
          '--disable-accelerated-2d-canvas',
          '--no-first-run',
          '--no-zygote',
          '--disable-gpu',
        ],
      },
    });

    this.messageHandler = new MessageHandler(this.client);
    this.setupEventHandlers();
  }

  private setupEventHandlers(): void {
    // QR Code generation
    this.client.on('qr', (qr) => {
      logger.info('QR Code received. Scan with your WhatsApp app:');
      qrcode.generate(qr, { small: true });
    });

    // Authentication
    this.client.on('authenticated', () => {
      logger.info('Authentication successful!');
    });

    this.client.on('auth_failure', (message) => {
      logger.error('Authentication failed:', message);
    });

    // Ready event
    this.client.on('ready', async () => {
      this.isReady = true;
      const botConfig = config.get();
      logger.info(`${botConfig.botName} is ready!`);
      logger.info(`Bot is connected and listening for messages...`);

      // Get bot info
      const info = this.client.info;
      if (info) {
        logger.info(`Connected as: ${info.pushname} (${info.wid.user})`);
      }
    });

    // Disconnected
    this.client.on('disconnected', (reason) => {
      logger.warn('Client disconnected:', reason);
      this.isReady = false;
    });

    // Message received
    this.client.on('message', async (message: Message) => {
      try {
        await this.messageHandler.handleMessage(message);
      } catch (error) {
        logger.error('Error handling message:', error);
      }
    });

    // Message creation (sent by bot)
    this.client.on('message_create', async (message: Message) => {
      // Optional: Handle messages sent by the bot
      if (message.fromMe) {
        logger.debug(`Bot sent message: ${message.body}`);
      }
    });

    // Loading screen
    this.client.on('loading_screen', (percent, message) => {
      logger.info(`Loading: ${percent}% - ${message}`);
    });
  }

  public async start(): Promise<void> {
    try {
      logger.info('Initializing WhatsApp bot...');
      await this.client.initialize();
    } catch (error) {
      logger.error('Failed to start bot:', error);
      throw error;
    }
  }

  public async stop(): Promise<void> {
    try {
      logger.info('Stopping WhatsApp bot...');
      await this.client.destroy();
      this.isReady = false;
      logger.info('Bot stopped successfully');
    } catch (error) {
      logger.error('Error stopping bot:', error);
      throw error;
    }
  }

  public getClient(): Client {
    return this.client;
  }

  public isClientReady(): boolean {
    return this.isReady;
  }
}
