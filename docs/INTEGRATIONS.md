# Integration Examples

This document provides examples of integrating external services and APIs with the WhatsApp Template Bot.

## Table of Contents

1. [OpenAI / ChatGPT Integration](#openai--chatgpt-integration)
2. [Weather API Integration](#weather-api-integration)
3. [Translation API](#translation-api)
4. [Payment Gateways](#payment-gateways)
5. [Database Integration](#database-integration)
6. [Calendar / Scheduling](#calendar--scheduling)
7. [Email Service](#email-service)
8. [SMS Service](#sms-service)
9. [File Storage](#file-storage)
10. [Web Scraping](#web-scraping)
11. [Webhook Integration](#webhook-integration)
12. [Analytics and Tracking](#analytics-and-tracking)

---

## OpenAI / ChatGPT Integration

Integrate AI-powered conversations into your bot.

### Installation

```bash
npm install openai
```

### Implementation

**src/services/openaiService.ts**
```typescript
import OpenAI from 'openai';
import logger from '../utils/logger';

class OpenAIService {
  private client: OpenAI;

  constructor() {
    this.client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
  }

  public async chat(prompt: string, conversationHistory: any[] = []): Promise<string> {
    try {
      const messages = [
        {
          role: 'system',
          content: 'You are a helpful WhatsApp assistant. Keep responses concise.'
        },
        ...conversationHistory,
        {
          role: 'user',
          content: prompt
        }
      ];

      const response = await this.client.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: messages as any,
        max_tokens: 500,
        temperature: 0.7,
      });

      const reply = response.choices[0]?.message?.content || 'No response generated.';
      logger.info(`OpenAI response generated (${response.usage?.total_tokens} tokens)`);

      return reply;
    } catch (error) {
      logger.error('OpenAI API error:', error);
      throw new Error('Failed to generate AI response');
    }
  }

  public async generateImage(prompt: string): Promise<string> {
    try {
      const response = await this.client.images.generate({
        model: 'dall-e-3',
        prompt: prompt,
        n: 1,
        size: '1024x1024',
      });

      return response.data[0].url || '';
    } catch (error) {
      logger.error('DALL-E API error:', error);
      throw new Error('Failed to generate image');
    }
  }
}

export default new OpenAIService();
```

**Add to messageHandler.ts**
```typescript
import openaiService from '../services/openaiService';
import { MessageMedia } from 'whatsapp-web.js';

case 'ai':
case 'ask':
  await this.handleAI(message, args);
  break;

case 'imagine':
  await this.handleImagine(message, args);
  break;

private async handleAI(message: Message, args: string[]): Promise<void> {
  if (args.length === 0) {
    await message.reply('⚠️ Please provide a question.\n\nUsage: !ai <question>');
    return;
  }

  const question = args.join(' ');

  try {
    await message.reply('🤔 Thinking...');
    const response = await openaiService.chat(question);
    await message.reply(`🤖 *AI Response:*\n\n${response}`);
  } catch (error) {
    logger.error('AI command error:', error);
    await message.reply('❌ Failed to get AI response. Please try again.');
  }
}

private async handleImagine(message: Message, args: string[]): Promise<void> {
  if (args.length === 0) {
    await message.reply('⚠️ Please describe what you want to see.\n\nUsage: !imagine <description>');
    return;
  }

  const prompt = args.join(' ');

  try {
    await message.reply('🎨 Generating image...');
    const imageUrl = await openaiService.generateImage(prompt);

    const media = await MessageMedia.fromUrl(imageUrl);
    await this.client.sendMessage(message.from, media, {
      caption: `Generated: "${prompt}"`
    });
  } catch (error) {
    logger.error('Image generation error:', error);
    await message.reply('❌ Failed to generate image. Please try again.');
  }
}
```

**Add to .env**
```env
OPENAI_API_KEY=sk-your-api-key-here
```

---

## Weather API Integration

Get real-time weather information.

### Installation

```bash
npm install axios
```

### Implementation

**src/services/weatherService.ts**
```typescript
import axios from 'axios';
import logger from '../utils/logger';

interface WeatherData {
  temp: number;
  feelsLike: number;
  condition: string;
  humidity: number;
  windSpeed: number;
  city: string;
  country: string;
}

class WeatherService {
  private apiKey: string;
  private baseUrl = 'https://api.openweathermap.org/data/2.5/weather';

  constructor() {
    this.apiKey = process.env.OPENWEATHER_API_KEY || '';
  }

  public async getWeather(city: string): Promise<WeatherData> {
    try {
      const response = await axios.get(this.baseUrl, {
        params: {
          q: city,
          appid: this.apiKey,
          units: 'metric',
        },
      });

      const data = response.data;

      return {
        temp: Math.round(data.main.temp),
        feelsLike: Math.round(data.main.feels_like),
        condition: data.weather[0].description,
        humidity: data.main.humidity,
        windSpeed: data.wind.speed,
        city: data.name,
        country: data.sys.country,
      };
    } catch (error) {
      logger.error('Weather API error:', error);
      throw new Error('Failed to fetch weather data');
    }
  }

  public async getForecast(city: string, days: number = 5): Promise<any[]> {
    try {
      const response = await axios.get('https://api.openweathermap.org/data/2.5/forecast', {
        params: {
          q: city,
          appid: this.apiKey,
          units: 'metric',
          cnt: days * 8, // 8 entries per day (3-hour intervals)
        },
      });

      return response.data.list;
    } catch (error) {
      logger.error('Forecast API error:', error);
      throw new Error('Failed to fetch forecast data');
    }
  }
}

export default new WeatherService();
```

**Add to messageHandler.ts**
```typescript
import weatherService from '../services/weatherService';

case 'weather':
case 'w':
  await this.handleWeather(message, args);
  break;

private async handleWeather(message: Message, args: string[]): Promise<void> {
  if (args.length === 0) {
    await message.reply('⚠️ Please specify a city.\n\nUsage: !weather <city>');
    return;
  }

  const city = args.join(' ');

  try {
    const weather = await weatherService.getWeather(city);

    const response = `🌤️ *Weather in ${weather.city}, ${weather.country}*\n\n` +
      `🌡️ Temperature: ${weather.temp}°C (Feels like ${weather.feelsLike}°C)\n` +
      `☁️ Condition: ${weather.condition}\n` +
      `💧 Humidity: ${weather.humidity}%\n` +
      `💨 Wind Speed: ${weather.windSpeed} m/s`;

    await message.reply(response);
    logger.info(`Weather fetched for ${city}`);
  } catch (error) {
    await message.reply(`❌ Could not fetch weather for "${city}". Please check the city name.`);
  }
}
```

---

## Translation API

Translate messages between languages.

### Implementation

**src/services/translationService.ts**
```typescript
import axios from 'axios';
import logger from '../utils/logger';

class TranslationService {
  private apiKey: string;

  constructor() {
    this.apiKey = process.env.GOOGLE_TRANSLATE_API_KEY || '';
  }

  public async translate(text: string, targetLang: string, sourceLang: string = 'auto'): Promise<string> {
    try {
      const response = await axios.post(
        'https://translation.googleapis.com/language/translate/v2',
        {},
        {
          params: {
            q: text,
            target: targetLang,
            source: sourceLang === 'auto' ? undefined : sourceLang,
            key: this.apiKey,
          },
        }
      );

      return response.data.data.translations[0].translatedText;
    } catch (error) {
      logger.error('Translation API error:', error);
      throw new Error('Translation failed');
    }
  }

  public async detectLanguage(text: string): Promise<string> {
    try {
      const response = await axios.post(
        'https://translation.googleapis.com/language/translate/v2/detect',
        {},
        {
          params: {
            q: text,
            key: this.apiKey,
          },
        }
      );

      return response.data.data.detections[0][0].language;
    } catch (error) {
      logger.error('Language detection error:', error);
      throw new Error('Language detection failed');
    }
  }
}

export default new TranslationService();
```

**Usage**
```typescript
case 'translate':
case 'tr':
  await this.handleTranslate(message, args);
  break;

private async handleTranslate(message: Message, args: string[]): Promise<void> {
  // Format: !translate <lang> <text> or !translate <text> (defaults to English)
  if (args.length === 0) {
    await message.reply('⚠️ Usage: !translate <language> <text>\n\nExample: !translate es Hello world');
    return;
  }

  const targetLang = args[0].toLowerCase();
  const text = args.slice(1).join(' ');

  if (!text) {
    await message.reply('⚠️ Please provide text to translate.');
    return;
  }

  try {
    const translated = await translationService.translate(text, targetLang);
    await message.reply(`🌐 *Translation (${targetLang}):*\n\n${translated}`);
  } catch (error) {
    await message.reply('❌ Translation failed. Check language code and try again.');
  }
}
```

---

## Payment Gateways

### Stripe Integration

**src/services/stripeService.ts**
```typescript
import Stripe from 'stripe';
import logger from '../utils/logger';

class StripeService {
  private stripe: Stripe;

  constructor() {
    this.stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
      apiVersion: '2023-10-16',
    });
  }

  public async createPaymentLink(
    amount: number,
    currency: string,
    description: string,
    metadata?: any
  ): Promise<string> {
    try {
      const paymentLink = await this.stripe.paymentLinks.create({
        line_items: [
          {
            price_data: {
              currency: currency,
              product_data: {
                name: description,
              },
              unit_amount: amount * 100, // Convert to cents
            },
            quantity: 1,
          },
        ],
        metadata: metadata,
      });

      logger.info(`Payment link created: ${paymentLink.id}`);
      return paymentLink.url;
    } catch (error) {
      logger.error('Stripe error:', error);
      throw new Error('Failed to create payment link');
    }
  }

  public async createInvoice(customerId: string, items: any[]): Promise<string> {
    try {
      const invoice = await this.stripe.invoices.create({
        customer: customerId,
        collection_method: 'send_invoice',
        days_until_due: 30,
      });

      // Add invoice items
      for (const item of items) {
        await this.stripe.invoiceItems.create({
          customer: customerId,
          invoice: invoice.id,
          amount: item.amount * 100,
          currency: item.currency,
          description: item.description,
        });
      }

      // Finalize and send
      await this.stripe.invoices.finalizeInvoice(invoice.id);
      await this.stripe.invoices.sendInvoice(invoice.id);

      return invoice.hosted_invoice_url || '';
    } catch (error) {
      logger.error('Invoice creation error:', error);
      throw new Error('Failed to create invoice');
    }
  }
}

export default new StripeService();
```

---

## Database Integration

### MongoDB Example

**src/services/database.ts**
```typescript
import { MongoClient, Db } from 'mongodb';
import logger from '../utils/logger';

class Database {
  private client: MongoClient | null = null;
  private db: Db | null = null;

  public async connect(): Promise<void> {
    try {
      const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017';
      const dbName = process.env.MONGODB_DB_NAME || 'whatsapp_bot';

      this.client = new MongoClient(uri);
      await this.client.connect();
      this.db = this.client.db(dbName);

      logger.info('Connected to MongoDB');
    } catch (error) {
      logger.error('MongoDB connection error:', error);
      throw error;
    }
  }

  public getDb(): Db {
    if (!this.db) {
      throw new Error('Database not connected');
    }
    return this.db;
  }

  public async disconnect(): Promise<void> {
    if (this.client) {
      await this.client.close();
      logger.info('Disconnected from MongoDB');
    }
  }
}

export default new Database();
```

**src/models/message.ts**
```typescript
import database from '../services/database';

export interface MessageRecord {
  phoneNumber: string;
  message: string;
  timestamp: Date;
  isCommand: boolean;
  command?: string;
}

export class MessageModel {
  private collection = database.getDb().collection('messages');

  public async save(record: MessageRecord): Promise<void> {
    await this.collection.insertOne(record);
  }

  public async getHistory(phoneNumber: string, limit: number = 50): Promise<MessageRecord[]> {
    return await this.collection
      .find({ phoneNumber })
      .sort({ timestamp: -1 })
      .limit(limit)
      .toArray() as MessageRecord[];
  }

  public async getStats(phoneNumber: string): Promise<any> {
    return await this.collection.aggregate([
      { $match: { phoneNumber } },
      {
        $group: {
          _id: '$phoneNumber',
          totalMessages: { $sum: 1 },
          commandCount: {
            $sum: { $cond: ['$isCommand', 1, 0] }
          }
        }
      }
    ]).toArray();
  }
}

export default new MessageModel();
```

---

## Calendar / Scheduling

### Google Calendar Integration

**src/services/calendarService.ts**
```typescript
import { google } from 'googleapis';
import logger from '../utils/logger';

class CalendarService {
  private calendar: any;

  constructor() {
    const auth = new google.auth.GoogleAuth({
      keyFile: process.env.GOOGLE_CREDENTIALS_PATH,
      scopes: ['https://www.googleapis.com/auth/calendar'],
    });

    this.calendar = google.calendar({ version: 'v3', auth });
  }

  public async createEvent(
    summary: string,
    description: string,
    startTime: Date,
    endTime: Date,
    attendees: string[] = []
  ): Promise<string> {
    try {
      const event = {
        summary,
        description,
        start: {
          dateTime: startTime.toISOString(),
          timeZone: 'UTC',
        },
        end: {
          dateTime: endTime.toISOString(),
          timeZone: 'UTC',
        },
        attendees: attendees.map(email => ({ email })),
        reminders: {
          useDefault: false,
          overrides: [
            { method: 'email', minutes: 24 * 60 },
            { method: 'popup', minutes: 30 },
          ],
        },
      };

      const response = await this.calendar.events.insert({
        calendarId: 'primary',
        resource: event,
      });

      logger.info(`Event created: ${response.data.id}`);
      return response.data.htmlLink;
    } catch (error) {
      logger.error('Calendar API error:', error);
      throw new Error('Failed to create event');
    }
  }

  public async listUpcomingEvents(maxResults: number = 10): Promise<any[]> {
    try {
      const response = await this.calendar.events.list({
        calendarId: 'primary',
        timeMin: new Date().toISOString(),
        maxResults,
        singleEvents: true,
        orderBy: 'startTime',
      });

      return response.data.items || [];
    } catch (error) {
      logger.error('Calendar list error:', error);
      throw new Error('Failed to list events');
    }
  }
}

export default new CalendarService();
```

---

## File Storage

### AWS S3 Integration

**src/services/storageService.ts**
```typescript
import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import logger from '../utils/logger';

class StorageService {
  private s3Client: S3Client;
  private bucketName: string;

  constructor() {
    this.s3Client = new S3Client({
      region: process.env.AWS_REGION || 'us-east-1',
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
      },
    });

    this.bucketName = process.env.AWS_S3_BUCKET || '';
  }

  public async uploadFile(
    fileBuffer: Buffer,
    fileName: string,
    contentType: string
  ): Promise<string> {
    try {
      const command = new PutObjectCommand({
        Bucket: this.bucketName,
        Key: fileName,
        Body: fileBuffer,
        ContentType: contentType,
      });

      await this.s3Client.send(command);

      logger.info(`File uploaded: ${fileName}`);
      return `https://${this.bucketName}.s3.amazonaws.com/${fileName}`;
    } catch (error) {
      logger.error('S3 upload error:', error);
      throw new Error('Failed to upload file');
    }
  }

  public async getSignedDownloadUrl(fileName: string, expiresIn: number = 3600): Promise<string> {
    try {
      const command = new GetObjectCommand({
        Bucket: this.bucketName,
        Key: fileName,
      });

      const url = await getSignedUrl(this.s3Client, command, { expiresIn });
      return url;
    } catch (error) {
      logger.error('S3 signed URL error:', error);
      throw new Error('Failed to generate download URL');
    }
  }
}

export default new StorageService();
```

**Usage with WhatsApp Media**
```typescript
private async handleSaveMedia(message: Message): Promise<void> {
  if (!message.hasMedia) {
    await message.reply('⚠️ Please send an image or file to save.');
    return;
  }

  try {
    await message.reply('📤 Uploading...');

    const media = await message.downloadMedia();
    const buffer = Buffer.from(media.data, 'base64');
    const fileName = `whatsapp_${Date.now()}.${media.mimetype.split('/')[1]}`;

    const url = await storageService.uploadFile(buffer, fileName, media.mimetype);

    await message.reply(`✅ File uploaded successfully!\n\n🔗 ${url}`);
  } catch (error) {
    await message.reply('❌ Failed to upload file.');
  }
}
```

---

## Webhook Integration

Create a webhook endpoint to receive external events.

**src/api/webhookServer.ts**
```typescript
import express from 'express';
import bodyParser from 'body-parser';
import { Client } from 'whatsapp-web.js';
import logger from '../utils/logger';

export class WebhookServer {
  private app: express.Application;
  private client: Client;
  private port: number;

  constructor(client: Client, port: number = 3000) {
    this.app = express();
    this.client = client;
    this.port = port;
    this.setupMiddleware();
    this.setupRoutes();
  }

  private setupMiddleware(): void {
    this.app.use(bodyParser.json());
    this.app.use(bodyParser.urlencoded({ extended: true }));
  }

  private setupRoutes(): void {
    // Health check
    this.app.get('/health', (req, res) => {
      res.json({ status: 'ok', timestamp: new Date().toISOString() });
    });

    // Send message webhook
    this.app.post('/webhook/send', async (req, res) => {
      try {
        const { phone, message } = req.body;

        if (!phone || !message) {
          return res.status(400).json({ error: 'Phone and message required' });
        }

        const chatId = `${phone}@c.us`;
        await this.client.sendMessage(chatId, message);

        logger.info(`Webhook message sent to ${phone}`);
        res.json({ success: true, message: 'Message sent' });
      } catch (error) {
        logger.error('Webhook error:', error);
        res.status(500).json({ error: 'Failed to send message' });
      }
    });

    // Receive notifications from external services
    this.app.post('/webhook/notify', async (req, res) => {
      try {
        const { recipients, message, priority } = req.body;

        for (const recipient of recipients) {
          const chatId = `${recipient}@c.us`;
          const prefix = priority === 'high' ? '🚨 ' : 'ℹ️ ';
          await this.client.sendMessage(chatId, prefix + message);
        }

        res.json({ success: true, notified: recipients.length });
      } catch (error) {
        logger.error('Notification webhook error:', error);
        res.status(500).json({ error: 'Failed to send notifications' });
      }
    });
  }

  public start(): void {
    this.app.listen(this.port, () => {
      logger.info(`Webhook server running on port ${this.port}`);
    });
  }
}
```

**Add to index.ts**
```typescript
import { WebhookServer } from './api/webhookServer';

// After bot starts
const webhookServer = new WebhookServer(bot.getClient(), 3000);
webhookServer.start();
```

---

## Analytics and Tracking

### Google Analytics Integration

**src/services/analyticsService.ts**
```typescript
import axios from 'axios';
import logger from '../utils/logger';

class AnalyticsService {
  private measurementId: string;
  private apiSecret: string;

  constructor() {
    this.measurementId = process.env.GA_MEASUREMENT_ID || '';
    this.apiSecret = process.env.GA_API_SECRET || '';
  }

  public async trackEvent(
    category: string,
    action: string,
    label?: string,
    value?: number
  ): Promise<void> {
    try {
      await axios.post(
        `https://www.google-analytics.com/mp/collect?measurement_id=${this.measurementId}&api_secret=${this.apiSecret}`,
        {
          client_id: 'whatsapp_bot',
          events: [
            {
              name: action,
              params: {
                event_category: category,
                event_label: label,
                value: value,
              },
            },
          ],
        }
      );

      logger.debug(`Analytics event tracked: ${category}/${action}`);
    } catch (error) {
      logger.error('Analytics error:', error);
    }
  }

  public async trackCommand(command: string, userId: string): Promise<void> {
    await this.trackEvent('command', command, userId);
  }

  public async trackMessage(messageType: string, userId: string): Promise<void> {
    await this.trackEvent('message', messageType, userId);
  }
}

export default new AnalyticsService();
```

---

## Next Steps

1. Choose the integrations you need
2. Install required dependencies
3. Add environment variables
4. Implement service classes
5. Add commands to message handler
6. Test thoroughly
7. Deploy and monitor

For more details, see:
- [Developer Guide](./DEVELOPER_GUIDE.md)
- [Architecture Documentation](./ARCHITECTURE.md)
- [Deployment Guide](./DEPLOYMENT.md)
