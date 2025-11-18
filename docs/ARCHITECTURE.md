# Architecture Documentation

This document describes the architecture and design patterns used in the WhatsApp Template Bot.

## Table of Contents

1. [System Overview](#system-overview)
2. [Architecture Diagram](#architecture-diagram)
3. [Core Components](#core-components)
4. [Data Flow](#data-flow)
5. [Design Patterns](#design-patterns)
6. [File Structure](#file-structure)
7. [Extension Points](#extension-points)

---

## System Overview

The WhatsApp Template Bot is built using a modular, event-driven architecture. It uses the `whatsapp-web.js` library to interface with WhatsApp Web and provides a flexible framework for handling messages, commands, and templates.

### Key Characteristics

- **Event-Driven**: Responds to WhatsApp events (messages, QR codes, connections)
- **Modular**: Clear separation of concerns across different modules
- **Extensible**: Easy to add new commands, templates, and features
- **Type-Safe**: Built with TypeScript for compile-time type checking
- **Configurable**: Environment-based configuration for different deployments

---

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                          WhatsApp Web                           │
│                      (External Service)                         │
└───────────────────────────┬─────────────────────────────────────┘
                            │
                            │ WebSocket/HTTP
                            │
┌───────────────────────────▼─────────────────────────────────────┐
│                    whatsapp-web.js Library                      │
│                      (Puppeteer-based)                          │
└───────────────────────────┬─────────────────────────────────────┘
                            │
                            │ Events (message, qr, ready, etc.)
                            │
┌───────────────────────────▼─────────────────────────────────────┐
│                      WhatsAppBot Client                         │
│                   (src/bot/whatsappClient.ts)                   │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐  │
│  │             Event Handler Registration                   │  │
│  │  - QR Code Generation                                    │  │
│  │  - Authentication                                        │  │
│  │  - Connection Management                                 │  │
│  │  - Message Events                                        │  │
│  └─────────────────────────────────────────────────────────┘  │
└───────────────────────────┬─────────────────────────────────────┘
                            │
                            │ Message Objects
                            │
┌───────────────────────────▼─────────────────────────────────────┐
│                      Message Handler                            │
│                   (src/bot/messageHandler.ts)                   │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐  │
│  │              Command Processing Pipeline                 │  │
│  │                                                          │  │
│  │  1. Message Validation                                   │  │
│  │  2. Command Parsing                                      │  │
│  │  3. Authorization Check                                  │  │
│  │  4. Command Routing                                      │  │
│  │  5. Response Generation                                  │  │
│  └─────────────────────────────────────────────────────────┘  │
└─────┬───────────────────────┬───────────────────────┬───────────┘
      │                       │                       │
      │                       │                       │
┌─────▼──────┐      ┌─────────▼────────┐     ┌──────▼──────────┐
│  Template  │      │   Configuration  │     │   Utilities     │
│  Manager   │      │     Manager      │     │   & Helpers     │
│            │      │                  │     │                 │
│  - Load    │      │  - Environment   │     │  - Parsing      │
│  - Render  │      │  - Validation    │     │  - Formatting   │
│  - CRUD    │      │  - Admin Check   │     │  - Validation   │
└─────┬──────┘      └──────────────────┘     └─────────────────┘
      │
┌─────▼──────────────────────┐
│     Template Files         │
│   (JSON in templates/)     │
└────────────────────────────┘

┌────────────────────────────────────────────────────────────────┐
│                      Supporting Services                       │
├────────────────────────────────────────────────────────────────┤
│  Logger (Winston)  │  Error Handler  │  Type Definitions      │
└────────────────────────────────────────────────────────────────┘
```

---

## Core Components

### 1. WhatsAppBot Client (`src/bot/whatsappClient.ts`)

**Purpose**: Manages the WhatsApp Web connection and lifecycle.

**Responsibilities**:
- Initialize WhatsApp Web client
- Handle QR code authentication
- Manage connection state
- Route messages to handlers
- Handle disconnections and reconnections

**Key Methods**:
```typescript
start(): Promise<void>          // Initialize and start the bot
stop(): Promise<void>           // Gracefully shutdown the bot
getClient(): Client             // Get underlying WhatsApp client
isClientReady(): boolean        // Check if bot is ready
```

**Events Handled**:
- `qr` - QR code generation
- `authenticated` - Successful authentication
- `ready` - Bot is ready to receive messages
- `message` - Incoming message
- `disconnected` - Connection lost

---

### 2. Message Handler (`src/bot/messageHandler.ts`)

**Purpose**: Process incoming messages and route commands.

**Responsibilities**:
- Parse incoming messages
- Extract commands and arguments
- Validate user permissions
- Route to appropriate command handlers
- Send responses

**Command Processing Flow**:
```
Message Received
    ↓
Check if from status broadcast → Ignore
    ↓
Check if from bot itself → Ignore
    ↓
Log message details
    ↓
Parse for command prefix
    ↓
Command found? → YES → Extract command & args
    ↓                         ↓
    NO                   Check admin permission
    ↓                         ↓
 Ignore                  Route to handler
                              ↓
                         Execute handler
                              ↓
                         Send response
```

---

### 3. Template Manager (`src/services/templateManager.ts`)

**Purpose**: Manage message templates and variable substitution.

**Responsibilities**:
- Load templates from JSON files
- Provide CRUD operations for templates
- Render templates with variables
- Categorize templates
- Create default templates

**Key Methods**:
```typescript
getTemplate(name: string): Template | undefined
getAllTemplates(): Template[]
getTemplatesByCategory(category: string): Template[]
renderTemplate(name: string, variables?: Record<string, string>): string | null
addTemplate(template: Template): boolean
deleteTemplate(name: string): boolean
reloadTemplates(): void
```

**Template Structure**:
```typescript
interface Template {
  name: string;           // Unique identifier
  content: string;        // Template text with {{variables}}
  description?: string;   // Human-readable description
  variables?: string[];   // List of available variables
  category?: string;      // Category for organization
}
```

---

### 4. Configuration Manager (`src/config/config.ts`)

**Purpose**: Centralize application configuration.

**Responsibilities**:
- Load environment variables
- Provide type-safe configuration access
- Validate configuration values
- Manage admin permissions

**Configuration Structure**:
```typescript
interface BotConfig {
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
```

---

### 5. Logger (`src/utils/logger.ts`)

**Purpose**: Centralized logging using Winston.

**Features**:
- Console and file logging
- Configurable log levels
- Timestamp and formatting
- Stack trace for errors

**Log Levels**:
- `error` - Error conditions
- `warn` - Warning conditions
- `info` - Informational messages
- `debug` - Debug messages

---

### 6. Utilities (`src/utils/helpers.ts`)

**Purpose**: Common utility functions used across the application.

**Functions**:
- `parseCommand()` - Extract command and args from message
- `formatPhoneNumber()` - Normalize phone numbers
- `isGroupMessage()` - Check if message is from group
- `getSenderNumber()` - Get sender's phone number
- `delay()` - Async delay utility
- `truncate()` - Truncate long strings
- `splitMessage()` - Split long messages into chunks
- `sanitizeInput()` - Prevent injection attacks

---

## Data Flow

### Incoming Message Flow

```
1. WhatsApp Web → whatsapp-web.js
   │
   ├─ User sends message via WhatsApp
   │
2. whatsapp-web.js → WhatsAppBot Client
   │
   ├─ Emits 'message' event with Message object
   │
3. WhatsAppBot Client → Message Handler
   │
   ├─ Validates message (not status, not from bot)
   ├─ Extracts sender information
   │
4. Message Handler → Command Parser
   │
   ├─ Checks for command prefix
   ├─ Extracts command name and arguments
   │
5. Command Router → Specific Handler
   │
   ├─ Routes based on command name
   ├─ Checks admin permissions if needed
   │
6. Command Handler → Services (Template Manager, etc.)
   │
   ├─ Fetches templates
   ├─ Processes data
   ├─ Prepares response
   │
7. Response → WhatsAppBot Client → WhatsApp Web
   │
   └─ Sends reply to user
```

### Template Rendering Flow

```
1. Command requests template
   │
2. Template Manager → File System
   │
   ├─ Looks up template by name
   │
3. Template Found?
   │
   ├─ YES → Load template content
   │   │
   │   ├─ Replace {{variables}} with provided values
   │   ├─ Clean up unused variables
   │   └─ Return rendered string
   │
   └─ NO → Return null
```

---

## Design Patterns

### 1. Singleton Pattern

Used for shared services that should have only one instance:

```typescript
// config.ts
class Config {
  private config: BotConfig;
  constructor() { /* ... */ }
  public get(): BotConfig { return this.config; }
}
export default new Config();

// Usage
import config from './config/config';
const botConfig = config.get();
```

**Applied to**:
- Configuration Manager
- Template Manager
- Logger

### 2. Command Pattern

Commands are encapsulated as methods with a consistent interface:

```typescript
private async handleCommand(
  message: Message,
  command: string,
  args: string[],
  isAdmin: boolean
): Promise<void>
```

**Benefits**:
- Easy to add new commands
- Consistent error handling
- Centralized routing

### 3. Strategy Pattern

Different authentication strategies can be used:

```typescript
new Client({
  authStrategy: new LocalAuth({ clientId: 'session-name' })
  // Could also be: new NoAuth() or custom strategy
});
```

### 4. Observer Pattern

Event-driven architecture using EventEmitter:

```typescript
this.client.on('message', async (message) => {
  // Handle message
});

this.client.on('qr', (qr) => {
  // Display QR code
});
```

### 5. Template Method Pattern

Template rendering follows a defined algorithm:

```typescript
public renderTemplate(name: string, variables?: Record<string, string>): string | null {
  // 1. Get template
  // 2. Replace variables
  // 3. Clean up
  // 4. Return result
}
```

---

## File Structure

```
whatsapp-template-bot/
│
├── src/                          # Source code
│   ├── bot/                      # Bot-related code
│   │   ├── whatsappClient.ts     # WhatsApp client wrapper
│   │   └── messageHandler.ts     # Message and command handling
│   │
│   ├── config/                   # Configuration
│   │   └── config.ts             # Environment config loader
│   │
│   ├── services/                 # Business logic services
│   │   └── templateManager.ts    # Template CRUD and rendering
│   │
│   ├── utils/                    # Utility functions
│   │   ├── logger.ts             # Winston logger setup
│   │   └── helpers.ts            # Common helper functions
│   │
│   └── index.ts                  # Application entry point
│
├── templates/                    # Template JSON files
│   ├── welcome.json
│   ├── help.json
│   └── ...
│
├── docs/                         # Documentation
│   ├── DEVELOPER_GUIDE.md
│   ├── ARCHITECTURE.md
│   ├── INTEGRATIONS.md
│   └── DEPLOYMENT.md
│
├── logs/                         # Log files (generated)
│
├── .wwebjs_auth/                 # Session data (generated)
│
├── dist/                         # Compiled JavaScript (generated)
│
├── .env                          # Environment variables (user-created)
├── .env.example                  # Environment template
├── .gitignore                    # Git ignore rules
├── .prettierrc                   # Prettier configuration
├── .eslintrc.json                # ESLint configuration
├── tsconfig.json                 # TypeScript configuration
├── package.json                  # Dependencies and scripts
├── README.md                     # Main documentation
└── LICENSE                       # License file
```

---

## Extension Points

### 1. Adding New Commands

Extend `MessageHandler` with new methods:

```typescript
// In messageHandler.ts
case 'newcommand':
  await this.handleNewCommand(message, args);
  break;

private async handleNewCommand(message: Message, args: string[]): Promise<void> {
  // Implementation
}
```

### 2. Adding Middleware

Create middleware system for pre-processing:

```typescript
// Before command handling
await this.applyMiddleware(message);
```

### 3. Custom Template Variables

Extend template rendering with custom variable processors:

```typescript
// Add dynamic variables
variables['timestamp'] = new Date().toISOString();
variables['random'] = Math.random().toString();
```

### 4. Database Integration

Add models and database services:

```typescript
// src/services/database.ts
// src/models/user.ts
// src/models/conversation.ts
```

### 5. External API Integration

Create service classes for external APIs:

```typescript
// src/services/weatherAPI.ts
// src/services/translationAPI.ts
```

### 6. Custom Authentication

Implement custom auth strategies:

```typescript
import { AuthStrategy } from 'whatsapp-web.js';

class CustomAuth extends AuthStrategy {
  // Implementation
}
```

### 7. Message Queue

Add queue for handling high message volumes:

```typescript
// src/services/messageQueue.ts
import Queue from 'bull';
```

### 8. Plugin System

Create a plugin architecture:

```typescript
// src/plugins/pluginManager.ts
interface Plugin {
  name: string;
  init(bot: WhatsAppBot): void;
  commands?: CommandDefinition[];
}
```

---

## Performance Considerations

### 1. Caching

- Template files are loaded once at startup
- Configuration is loaded once
- Consider caching frequently accessed data

### 2. Async Operations

- All I/O operations are async
- Use Promise.all() for parallel operations
- Implement timeouts for external API calls

### 3. Message Queuing

For high-volume bots, consider:
- Message queue (Bull, RabbitMQ)
- Rate limiting
- Batch processing

### 4. Resource Management

- Clean up resources on shutdown
- Implement connection pooling for databases
- Monitor memory usage

---

## Security Considerations

### 1. Input Validation

```typescript
// Sanitize user input
const sanitized = sanitizeInput(userInput);
```

### 2. Admin Authorization

```typescript
if (!config.isAdmin(senderNumber)) {
  return; // Reject unauthorized access
}
```

### 3. Environment Variables

- Never commit `.env` files
- Use strong session names
- Rotate credentials regularly

### 4. Rate Limiting

Implement rate limiting to prevent abuse:
- Per-user message limits
- Command cooldowns
- Spam detection

---

## Monitoring and Observability

### 1. Logging

- All important actions are logged
- Errors include stack traces
- Log rotation for file logs

### 2. Health Checks

Add health check endpoint:

```typescript
public isHealthy(): boolean {
  return this.isReady && this.client.info !== null;
}
```

### 3. Metrics

Consider adding:
- Message count
- Command usage statistics
- Error rates
- Response times

---

## Future Architecture Improvements

1. **Microservices**: Split into separate services (API, Bot, Template Service)
2. **Event Sourcing**: Store all events for replay and analysis
3. **CQRS**: Separate read and write operations
4. **WebSocket API**: Real-time dashboard for monitoring
5. **Multi-Instance**: Support multiple bot instances with shared state
6. **GraphQL API**: Flexible API for frontend applications

---

## Conclusion

This architecture provides a solid foundation for a production WhatsApp bot while remaining simple enough for easy understanding and modification. The modular design allows for incremental improvements and feature additions without major refactoring.

For specific implementation details, refer to:
- [Developer Guide](./DEVELOPER_GUIDE.md) - How to add features
- [Integration Examples](./INTEGRATIONS.md) - Integration patterns
- [Deployment Guide](./DEPLOYMENT.md) - Production deployment
