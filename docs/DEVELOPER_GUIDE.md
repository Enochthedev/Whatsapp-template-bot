# Developer Guide

This guide will help you understand the codebase and add new features to the WhatsApp Template Bot.

## Table of Contents

1. [Adding New Commands](#adding-new-commands)
2. [Creating Custom Templates](#creating-custom-templates)
3. [Adding Middleware](#adding-middleware)
4. [Working with Messages](#working-with-messages)
5. [Database Integration](#database-integration)
6. [Custom Handlers](#custom-handlers)
7. [Error Handling](#error-handling)
8. [Testing](#testing)

---

## Adding New Commands

### Step 1: Define the Command Handler

Open `src/bot/messageHandler.ts` and add your command to the switch statement in the `handleCommand` method:

```typescript
case 'mycommand':
  await this.handleMyCommand(message, args);
  break;
```

### Step 2: Implement the Handler Method

Add the implementation below in the same file:

```typescript
private async handleMyCommand(message: Message, args: string[]): Promise<void> {
  try {
    // Your command logic here
    const response = `Command executed with args: ${args.join(', ')}`;
    await message.reply(response);

    logger.info(`Command 'mycommand' executed by ${getSenderNumber(message)}`);
  } catch (error) {
    logger.error('Error in handleMyCommand:', error);
    await message.reply('❌ An error occurred while processing your command.');
  }
}
```

### Step 3: Update the Help Command

Update the help message in the `handleHelp` method to include your new command:

```typescript
`${this.botConfig.botPrefix}mycommand <arg1> <arg2> - Description of your command\n`
```

### Complete Example: Weather Command

```typescript
// In handleCommand switch
case 'weather':
case 'w':
  await this.handleWeather(message, args);
  break;

// Handler implementation
private async handleWeather(message: Message, args: string[]): Promise<void> {
  if (args.length === 0) {
    await message.reply(
      `⚠️ Please specify a city.\n\nUsage: *${this.botConfig.botPrefix}weather <city>*`
    );
    return;
  }

  const city = args.join(' ');

  try {
    // Simulate API call (replace with actual weather API)
    const weatherData = await this.fetchWeatherData(city);

    const response = `🌤️ *Weather in ${city}*\n\n` +
      `Temperature: ${weatherData.temp}°C\n` +
      `Condition: ${weatherData.condition}\n` +
      `Humidity: ${weatherData.humidity}%`;

    await message.reply(response);
    logger.info(`Weather command executed for city: ${city}`);
  } catch (error) {
    logger.error('Error fetching weather:', error);
    await message.reply('❌ Failed to fetch weather data. Please try again.');
  }
}

private async fetchWeatherData(city: string): Promise<any> {
  // Implement actual API call here
  // Example: using axios to call OpenWeatherMap API
  return {
    temp: 25,
    condition: 'Sunny',
    humidity: 60
  };
}
```

### Command with Admin Protection

```typescript
case 'deletedata':
  if (isAdmin) {
    await this.handleDeleteData(message, args);
  } else {
    await message.reply('❌ You do not have permission to use this command.');
    logger.warn(`Unauthorized access attempt by ${getSenderNumber(message)}`);
  }
  break;
```

---

## Creating Custom Templates

### Method 1: JSON Files

Create a new file in the `templates/` directory:

**templates/notification.json**
```json
{
  "name": "notification",
  "content": "🔔 *Notification*\n\n{{title}}\n\n{{message}}\n\n_Sent at {{timestamp}}_",
  "description": "Generic notification template",
  "variables": ["title", "message", "timestamp"],
  "category": "notifications"
}
```

### Method 2: Programmatically

```typescript
import templateManager from '../services/templateManager';

// Create template
const newTemplate = {
  name: 'promo',
  content: '🎉 *Special Offer!*\n\n{{offer}}\n\nValid until: {{expiry}}',
  description: 'Promotional message',
  variables: ['offer', 'expiry'],
  category: 'marketing'
};

// Add template
const success = templateManager.addTemplate(newTemplate);

// Use template
const rendered = templateManager.renderTemplate('promo', {
  offer: '50% off all items',
  expiry: '2025-12-31'
});
```

### Template with Conditional Content

```typescript
public renderAdvancedTemplate(
  name: string,
  variables: Record<string, any>
): string | null {
  const template = templateManager.getTemplate(name);
  if (!template) return null;

  let content = template.content;

  // Replace variables
  Object.keys(variables).forEach(key => {
    const regex = new RegExp(`{{${key}}}`, 'g');
    content = content.replace(regex, String(variables[key]));
  });

  // Handle conditionals (custom syntax)
  // Example: {{if:isPremium}}Premium content{{endif}}
  if (variables.isPremium) {
    content = content.replace(/{{if:isPremium}}(.*?){{endif}}/g, '$1');
  } else {
    content = content.replace(/{{if:isPremium}}.*?{{endif}}/g, '');
  }

  return content;
}
```

---

## Adding Middleware

Create a middleware system for processing messages before they reach command handlers.

### Step 1: Create Middleware Interface

**src/bot/middleware.ts**
```typescript
import { Message } from 'whatsapp-web.js';
import logger from '../utils/logger';

export type MiddlewareFunction = (
  message: Message,
  next: () => Promise<void>
) => Promise<void>;

export class MiddlewareManager {
  private middlewares: MiddlewareFunction[] = [];

  public use(middleware: MiddlewareFunction): void {
    this.middlewares.push(middleware);
  }

  public async execute(message: Message, finalHandler: () => Promise<void>): Promise<void> {
    let index = 0;

    const next = async (): Promise<void> => {
      if (index < this.middlewares.length) {
        const middleware = this.middlewares[index++];
        await middleware(message, next);
      } else {
        await finalHandler();
      }
    };

    await next();
  }
}
```

### Step 2: Create Middleware Functions

**src/bot/middlewares/rateLimiter.ts**
```typescript
import { Message } from 'whatsapp-web.js';
import { getSenderNumber } from '../../utils/helpers';
import logger from '../../utils/logger';

const rateLimitMap = new Map<string, { count: number; resetTime: number }>();
const MAX_REQUESTS = 10;
const TIME_WINDOW = 60000; // 1 minute

export const rateLimiter = async (message: Message, next: () => Promise<void>) => {
  const sender = getSenderNumber(message);
  const now = Date.now();

  let userLimit = rateLimitMap.get(sender);

  if (!userLimit || now > userLimit.resetTime) {
    userLimit = { count: 1, resetTime: now + TIME_WINDOW };
    rateLimitMap.set(sender, userLimit);
    await next();
    return;
  }

  if (userLimit.count >= MAX_REQUESTS) {
    logger.warn(`Rate limit exceeded for ${sender}`);
    await message.reply('⚠️ Too many requests. Please wait a moment.');
    return;
  }

  userLimit.count++;
  await next();
};
```

**src/bot/middlewares/logger.ts**
```typescript
import { Message } from 'whatsapp-web.js';
import { getSenderNumber, isGroupMessage } from '../../utils/helpers';
import logger from '../../utils/logger';

export const messageLogger = async (message: Message, next: () => Promise<void>) => {
  const sender = getSenderNumber(message);
  const chatType = isGroupMessage(message) ? 'GROUP' : 'PRIVATE';

  logger.info(`[${chatType}] Message from ${sender}: ${message.body.substring(0, 100)}`);

  await next();
};
```

**src/bot/middlewares/spam.ts**
```typescript
import { Message } from 'whatsapp-web.js';
import { getSenderNumber } from '../../utils/helpers';

const SPAM_THRESHOLD = 5;
const SPAM_WINDOW = 5000; // 5 seconds

const messageTimestamps = new Map<string, number[]>();

export const spamFilter = async (message: Message, next: () => Promise<void>) => {
  const sender = getSenderNumber(message);
  const now = Date.now();

  let timestamps = messageTimestamps.get(sender) || [];

  // Remove old timestamps
  timestamps = timestamps.filter(time => now - time < SPAM_WINDOW);
  timestamps.push(now);

  messageTimestamps.set(sender, timestamps);

  if (timestamps.length > SPAM_THRESHOLD) {
    await message.reply('⚠️ Please slow down! You are sending too many messages.');
    return;
  }

  await next();
};
```

### Step 3: Apply Middleware

**src/bot/messageHandler.ts**
```typescript
import { MiddlewareManager } from './middleware';
import { rateLimiter } from './middlewares/rateLimiter';
import { messageLogger } from './middlewares/logger';
import { spamFilter } from './middlewares/spam';

export class MessageHandler {
  private client: Client;
  private botConfig = config.get();
  private middleware: MiddlewareManager;

  constructor(client: Client) {
    this.client = client;
    this.middleware = new MiddlewareManager();
    this.setupMiddleware();
  }

  private setupMiddleware(): void {
    this.middleware.use(messageLogger);
    this.middleware.use(rateLimiter);
    this.middleware.use(spamFilter);
  }

  public async handleMessage(message: Message): Promise<void> {
    await this.middleware.execute(message, async () => {
      // Original message handling logic
      // ...
    });
  }
}
```

---

## Working with Messages

### Sending Different Message Types

```typescript
// Text message
await message.reply('Hello, World!');

// Message with mentions
const contact = await message.getContact();
await message.reply(`Hello @${contact.number}`, {
  mentions: [contact]
});

// Send media
import { MessageMedia } from 'whatsapp-web.js';

// From URL
const media = await MessageMedia.fromUrl('https://example.com/image.jpg');
await message.reply(media, { caption: 'Check this out!' });

// From file path
const media = MessageMedia.fromFilePath('./images/photo.jpg');
await client.sendMessage(message.from, media);

// Send location
await client.sendMessage(message.from, {
  location: {
    latitude: 40.7128,
    longitude: -74.0060,
    description: 'New York City'
  }
});

// Send contact card
await client.sendMessage(message.from, {
  contact: {
    name: { formattedName: 'John Doe' },
    phones: [{ phone: '+1234567890' }]
  }
});
```

### Handling Media Messages

```typescript
private async handleMediaMessage(message: Message): Promise<void> {
  if (message.hasMedia) {
    const media = await message.downloadMedia();

    if (!media) {
      await message.reply('❌ Failed to download media.');
      return;
    }

    logger.info(`Received media: ${media.mimetype}, size: ${media.data.length}`);

    // Process based on type
    if (media.mimetype.startsWith('image/')) {
      await this.processImage(media, message);
    } else if (media.mimetype.startsWith('video/')) {
      await this.processVideo(media, message);
    } else if (media.mimetype.startsWith('audio/')) {
      await this.processAudio(media, message);
    }
  }
}

private async processImage(media: MessageMedia, message: Message): Promise<void> {
  // Example: Save image
  const fs = require('fs');
  const buffer = Buffer.from(media.data, 'base64');
  const filename = `uploads/image_${Date.now()}.jpg`;

  fs.writeFileSync(filename, buffer);
  await message.reply(`✅ Image saved as ${filename}`);
}
```

### Message Reactions

```typescript
// React to message
await message.react('👍');

// Remove reaction
await message.react('');
```

### Edit and Delete Messages

```typescript
// Edit sent message
const sentMessage = await message.reply('Initial text');
await sentMessage.edit('Updated text');

// Delete message
await sentMessage.delete(true); // true = delete for everyone
```

---

## Database Integration

### Example: MongoDB Integration

**src/services/database.ts**
```typescript
import { MongoClient, Db, Collection } from 'mongodb';
import logger from '../utils/logger';

class Database {
  private client: MongoClient | null = null;
  private db: Db | null = null;

  public async connect(uri: string, dbName: string): Promise<void> {
    try {
      this.client = new MongoClient(uri);
      await this.client.connect();
      this.db = this.client.db(dbName);
      logger.info('Connected to MongoDB');
    } catch (error) {
      logger.error('MongoDB connection error:', error);
      throw error;
    }
  }

  public getCollection(name: string): Collection {
    if (!this.db) {
      throw new Error('Database not connected');
    }
    return this.db.collection(name);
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

**src/models/user.ts**
```typescript
import database from '../services/database';

export interface User {
  phoneNumber: string;
  name: string;
  joinedAt: Date;
  messageCount: number;
  lastActive: Date;
}

export class UserModel {
  private collection = database.getCollection('users');

  public async createUser(userData: Partial<User>): Promise<User> {
    const user: User = {
      phoneNumber: userData.phoneNumber!,
      name: userData.name || 'Unknown',
      joinedAt: new Date(),
      messageCount: 0,
      lastActive: new Date(),
    };

    await this.collection.insertOne(user);
    return user;
  }

  public async findUser(phoneNumber: string): Promise<User | null> {
    return await this.collection.findOne({ phoneNumber }) as User | null;
  }

  public async updateMessageCount(phoneNumber: string): Promise<void> {
    await this.collection.updateOne(
      { phoneNumber },
      {
        $inc: { messageCount: 1 },
        $set: { lastActive: new Date() }
      }
    );
  }

  public async getUserStats(phoneNumber: string): Promise<any> {
    const user = await this.findUser(phoneNumber);
    if (!user) return null;

    return {
      name: user.name,
      messageCount: user.messageCount,
      memberSince: user.joinedAt,
      lastActive: user.lastActive,
    };
  }
}

export default new UserModel();
```

### Using Database in Commands

```typescript
import userModel from '../models/user';

private async handleStats(message: Message): Promise<void> {
  const sender = getSenderNumber(message);
  const stats = await userModel.getUserStats(sender);

  if (!stats) {
    await message.reply('❌ No data found for your account.');
    return;
  }

  const response = `📊 *Your Statistics*\n\n` +
    `Name: ${stats.name}\n` +
    `Messages: ${stats.messageCount}\n` +
    `Member Since: ${stats.memberSince.toLocaleDateString()}\n` +
    `Last Active: ${stats.lastActive.toLocaleString()}`;

  await message.reply(response);
}
```

---

## Error Handling

### Global Error Handler

**src/utils/errorHandler.ts**
```typescript
import logger from './logger';
import { Message } from 'whatsapp-web.js';

export class AppError extends Error {
  constructor(
    public message: string,
    public statusCode: number = 500,
    public isOperational: boolean = true
  ) {
    super(message);
    Object.setPrototypeOf(this, AppError.prototype);
  }
}

export async function handleError(error: Error, message?: Message): Promise<void> {
  logger.error('Error occurred:', error);

  if (message) {
    if (error instanceof AppError && error.isOperational) {
      await message.reply(`❌ ${error.message}`);
    } else {
      await message.reply('❌ An unexpected error occurred. Please try again later.');
    }
  }
}

export function wrapAsync(fn: Function) {
  return async (...args: any[]) => {
    try {
      await fn(...args);
    } catch (error) {
      await handleError(error as Error, args[0]);
    }
  };
}
```

### Usage in Commands

```typescript
private async handleRiskyOperation(message: Message): Promise<void> {
  try {
    // Validation
    if (!someCondition) {
      throw new AppError('Invalid input provided', 400);
    }

    // Operation that might fail
    const result = await performOperation();

    await message.reply(`✅ Success: ${result}`);
  } catch (error) {
    if (error instanceof AppError) {
      throw error; // Re-throw operational errors
    }
    // Log and throw new error for unexpected errors
    logger.error('Unexpected error in handleRiskyOperation:', error);
    throw new AppError('Operation failed unexpectedly');
  }
}
```

---

## Testing

### Unit Tests Example

**tests/utils/helpers.test.ts**
```typescript
import { parseCommand, formatPhoneNumber } from '../../src/utils/helpers';

describe('Helpers', () => {
  describe('parseCommand', () => {
    it('should parse command with prefix', () => {
      const result = parseCommand('!help me please', '!');
      expect(result).toEqual({
        command: 'help',
        args: ['me', 'please']
      });
    });

    it('should return null for non-command messages', () => {
      const result = parseCommand('Hello world', '!');
      expect(result).toBeNull();
    });
  });

  describe('formatPhoneNumber', () => {
    it('should remove non-digit characters', () => {
      expect(formatPhoneNumber('+1 (234) 567-8900')).toBe('12345678900');
    });
  });
});
```

---

## Best Practices

1. **Always use TypeScript types** for better code quality
2. **Log important actions** using the logger
3. **Handle errors gracefully** with try-catch blocks
4. **Validate user input** before processing
5. **Use async/await** for asynchronous operations
6. **Keep commands modular** and single-responsibility
7. **Add JSDoc comments** for complex functions
8. **Test your changes** before committing
9. **Follow the existing code style** (Prettier/ESLint)
10. **Update documentation** when adding features

---

## Next Steps

- Read the [Architecture Documentation](./ARCHITECTURE.md)
- Check out [Integration Examples](./INTEGRATIONS.md)
- See [Deployment Guide](./DEPLOYMENT.md)
- Review [Contributing Guidelines](../CONTRIBUTING.md)
