import { Message } from 'whatsapp-web.js';

/**
 * Extracts command and arguments from a message
 */
export function parseCommand(message: string, prefix: string): { command: string; args: string[] } | null {
  if (!message.startsWith(prefix)) {
    return null;
  }

  const parts = message.slice(prefix.length).trim().split(/\s+/);
  const command = parts[0].toLowerCase();
  const args = parts.slice(1);

  return { command, args };
}

/**
 * Formats a phone number to standard format
 */
export function formatPhoneNumber(phoneNumber: string): string {
  return phoneNumber.replace(/[^\d]/g, '');
}

/**
 * Checks if a message is from a group
 */
export function isGroupMessage(message: Message): boolean {
  return message.from.includes('@g.us');
}

/**
 * Gets the sender's phone number from a message
 */
export function getSenderNumber(message: Message): string {
  if (isGroupMessage(message)) {
    return message.author || message.from;
  }
  return message.from;
}

/**
 * Delays execution for specified milliseconds
 */
export function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Truncates text to a maximum length
 */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength - 3) + '...';
}

/**
 * Validates if a string is a valid phone number format
 */
export function isValidPhoneNumber(phoneNumber: string): boolean {
  const cleaned = formatPhoneNumber(phoneNumber);
  return /^\d{10,15}$/.test(cleaned);
}

/**
 * Formats a timestamp to a readable date string
 */
export function formatTimestamp(timestamp: number): string {
  const date = new Date(timestamp * 1000);
  return date.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Escapes markdown special characters
 */
export function escapeMarkdown(text: string): string {
  return text.replace(/([*_~`])/g, '\\$1');
}

/**
 * Splits a long message into chunks
 */
export function splitMessage(text: string, maxLength: number = 4000): string[] {
  const chunks: string[] = [];
  let currentChunk = '';

  const lines = text.split('\n');

  for (const line of lines) {
    if (currentChunk.length + line.length + 1 > maxLength) {
      if (currentChunk) {
        chunks.push(currentChunk);
        currentChunk = '';
      }

      if (line.length > maxLength) {
        // Split long line into smaller chunks
        let remaining = line;
        while (remaining.length > 0) {
          chunks.push(remaining.substring(0, maxLength));
          remaining = remaining.substring(maxLength);
        }
      } else {
        currentChunk = line;
      }
    } else {
      currentChunk += (currentChunk ? '\n' : '') + line;
    }
  }

  if (currentChunk) {
    chunks.push(currentChunk);
  }

  return chunks;
}

/**
 * Extracts mentions from a message
 */
export function extractMentions(message: Message): string[] {
  return message.mentionedIds || [];
}

/**
 * Creates a mention string for WhatsApp
 */
export function createMention(phoneNumber: string): string {
  return `@${formatPhoneNumber(phoneNumber)}`;
}

/**
 * Sanitizes user input to prevent injection attacks
 */
export function sanitizeInput(input: string): string {
  return input.replace(/[<>]/g, '');
}
