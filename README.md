# WhatsApp Template Bot

A powerful and flexible WhatsApp bot built with TypeScript that supports template-based messaging, custom commands, and more.

## Quick Start

```bash
# Clone and install
git clone https://github.com/Enochthedev/Whatsapp-template-bot.git
cd Whatsapp-template-bot
npm install

# Configure
cp .env.example .env
# Edit .env with your settings

# Run
npm run dev
# Scan QR code with WhatsApp
```

## Features

- **Template System**: Create and manage reusable message templates with variable support
- **Command Handler**: Built-in command processing with customizable prefix
- **Admin Controls**: Special commands for administrators
- **Logging**: Comprehensive logging system using Winston
- **Type-Safe**: Built with TypeScript for better code quality
- **Auto-reconnect**: Persistent authentication using LocalAuth strategy
- **Broadcast**: Send messages to all chats (admin only)
- **Customizable**: Easy configuration through environment variables

## Prerequisites

- Node.js 16.x or higher
- npm or yarn
- A WhatsApp account

## Installation

1. Clone the repository:
```bash
git clone https://github.com/Enochthedev/Whatsapp-template-bot.git
cd Whatsapp-template-bot
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file from the example:
```bash
cp .env.example .env
```

4. Configure your `.env` file:
```env
BOT_NAME=My WhatsApp Bot
BOT_PREFIX=!
SESSION_NAME=whatsapp-session
LOG_LEVEL=info
ADMIN_NUMBERS=1234567890,9876543210
ENABLE_LOGGING=true
```

## Usage

### Development Mode

Run the bot in development mode with auto-reload:
```bash
npm run dev
```

### Production Mode

Build and run the bot:
```bash
npm run build
npm start
```

### First Time Setup

1. Run the bot using one of the commands above
2. Scan the QR code with your WhatsApp mobile app:
   - Open WhatsApp on your phone
   - Go to Settings > Linked Devices
   - Tap "Link a Device"
   - Scan the QR code displayed in the terminal

3. Wait for the bot to connect and show "Bot is ready!"

## Commands

### User Commands

- `!help` - Show help message with available commands
- `!templates` - List all available templates
- `!template <name> [variables]` - Use a specific template
- `!ping` - Check bot responsiveness
- `!info` - Show bot information

### Admin Commands

- `!reload` - Reload all templates
- `!broadcast <message>` - Send a message to all chats

## Templates

Templates are stored in the `templates/` directory as JSON files. Each template can contain variables using the `{{variable}}` syntax.

### Template Structure

```json
{
  "name": "welcome",
  "content": "Welcome to {{botName}}! 👋\n\nHello {{name}}, how can I help you today?",
  "description": "Welcome message for new users",
  "variables": ["botName", "name"],
  "category": "greetings"
}
```

### Using Templates

```
!template welcome
!template welcome botName=MyBot name=John
```

### Creating New Templates

1. Create a new JSON file in the `templates/` directory
2. Follow the template structure shown above
3. Reload templates using `!reload` (admin only) or restart the bot

### Default Templates

The bot comes with several default templates:
- **welcome**: Welcome message for new users
- **help**: Help message showing available commands
- **goodbye**: Goodbye message
- **error**: Generic error message

## Project Structure

```
whatsapp-template-bot/
├── src/
│   ├── bot/
│   │   ├── whatsappClient.ts    # Main WhatsApp client
│   │   └── messageHandler.ts    # Message and command handler
│   ├── config/
│   │   └── config.ts             # Configuration management
│   ├── services/
│   │   └── templateManager.ts   # Template management system
│   ├── utils/
│   │   ├── logger.ts             # Winston logger setup
│   │   └── helpers.ts            # Utility functions
│   └── index.ts                  # Application entry point
├── templates/                    # Template JSON files
├── logs/                         # Log files
├── .env                          # Environment variables
├── .env.example                  # Example environment file
├── tsconfig.json                 # TypeScript configuration
└── package.json                  # Project dependencies
```

## Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `BOT_NAME` | Name of the bot | WhatsApp Template Bot |
| `BOT_PREFIX` | Command prefix | ! |
| `SESSION_NAME` | Session storage name | whatsapp-session |
| `LOG_LEVEL` | Logging level (error, warn, info, debug) | info |
| `LOG_FILE` | Log file path | logs/bot.log |
| `ADMIN_NUMBERS` | Comma-separated admin phone numbers | - |
| `ENABLE_LOGGING` | Enable file logging | true |
| `ENABLE_AUTO_READ` | Auto-read messages | false |
| `ENABLE_TYPING_INDICATOR` | Show typing indicator | true |
| `TEMPLATES_DIR` | Templates directory | ./templates |

### Admin Numbers Format

Admin numbers should be in the format: `countrycode+number` without spaces or special characters.

Example:
```
ADMIN_NUMBERS=1234567890,9876543210
```

## Documentation

Comprehensive documentation is available in the `docs/` directory:

- **[Developer Guide](docs/DEVELOPER_GUIDE.md)** - Learn how to add commands, create templates, and extend the bot
- **[Architecture](docs/ARCHITECTURE.md)** - Understand the system design and architecture
- **[Integrations](docs/INTEGRATIONS.md)** - Examples of integrating external services (OpenAI, Weather API, etc.)
- **[Deployment](docs/DEPLOYMENT.md)** - Deploy to various platforms (VPS, Docker, Cloud)
- **[Contributing](CONTRIBUTING.md)** - Guidelines for contributing to the project

## Development

### Scripts

- `npm run dev` - Run in development mode with ts-node
- `npm run build` - Compile TypeScript to JavaScript
- `npm start` - Run the compiled JavaScript
- `npm run watch` - Watch for changes and recompile
- `npm run clean` - Remove build files
- `npm run lint` - Lint code with ESLint
- `npm run format` - Format code with Prettier

### Adding New Commands

For detailed instructions on adding commands, see the [Developer Guide](docs/DEVELOPER_GUIDE.md).

Quick example:

1. Open `src/bot/messageHandler.ts`
2. Add a new case in the `handleCommand` switch statement
3. Implement the command handler method
4. Update the help command to include the new command

Example:
```typescript
case 'mycommand':
  await this.handleMyCommand(message, args);
  break;
```

## Troubleshooting

### QR Code Not Appearing

- Make sure your terminal supports displaying QR codes
- Try running in a different terminal
- Check if the bot has internet connectivity

### Authentication Failed

- Delete the `.wwebjs_auth/` directory
- Restart the bot and scan the QR code again

### Bot Not Responding

- Check the logs in the `logs/` directory
- Verify your `.env` configuration
- Make sure the bot is connected (check terminal output)
- Ensure you're using the correct command prefix

### Session Issues

- Delete the `.wwebjs_auth/` and `.wwebjs_cache/` directories
- Restart the bot
- Scan the QR code again

## Security Considerations

- Never commit your `.env` file to version control
- Keep your session files (`.wwebjs_auth/`) secure
- Only give admin access to trusted phone numbers
- Regularly update dependencies to patch security vulnerabilities

## Contributing

Contributions are welcome! Please read our [Contributing Guidelines](CONTRIBUTING.md) for details on our code of conduct and the process for submitting pull requests.

Quick steps:

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'feat: add some amazing feature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

For more details, see [CONTRIBUTING.md](CONTRIBUTING.md).

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Acknowledgments

- [whatsapp-web.js](https://github.com/pedroslopez/whatsapp-web.js) - WhatsApp Web API client
- [Winston](https://github.com/winstonjs/winston) - Logging library
- [TypeScript](https://www.typescriptlang.org/) - Programming language

## Support

If you encounter any issues or have questions, please:
1. Check the troubleshooting section above
2. Review existing issues on GitHub
3. Create a new issue with detailed information about your problem

## Disclaimer

This bot is not affiliated with, endorsed by, or in any way officially connected with WhatsApp or Meta Platforms, Inc. Use at your own risk and ensure compliance with WhatsApp's Terms of Service.
