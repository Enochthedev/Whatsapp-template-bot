# Contributing to WhatsApp Template Bot

Thank you for your interest in contributing to the WhatsApp Template Bot! This document provides guidelines and instructions for contributing to the project.

## Table of Contents

1. [Code of Conduct](#code-of-conduct)
2. [Getting Started](#getting-started)
3. [Development Workflow](#development-workflow)
4. [Coding Standards](#coding-standards)
5. [Commit Guidelines](#commit-guidelines)
6. [Pull Request Process](#pull-request-process)
7. [Testing](#testing)
8. [Documentation](#documentation)
9. [Issue Reporting](#issue-reporting)
10. [Community](#community)

---

## Code of Conduct

### Our Pledge

We pledge to make participation in our project a harassment-free experience for everyone, regardless of age, body size, disability, ethnicity, gender identity and expression, level of experience, nationality, personal appearance, race, religion, or sexual identity and orientation.

### Our Standards

**Positive behavior includes:**
- Using welcoming and inclusive language
- Being respectful of differing viewpoints and experiences
- Gracefully accepting constructive criticism
- Focusing on what is best for the community
- Showing empathy towards other community members

**Unacceptable behavior includes:**
- Trolling, insulting/derogatory comments, and personal or political attacks
- Public or private harassment
- Publishing others' private information without explicit permission
- Other conduct which could reasonably be considered inappropriate

### Enforcement

Instances of abusive, harassing, or otherwise unacceptable behavior may be reported by contacting the project team. All complaints will be reviewed and investigated promptly and fairly.

---

## Getting Started

### Prerequisites

Before you begin, ensure you have:

- Node.js 16+ installed
- Git installed
- A GitHub account
- Basic understanding of TypeScript
- Familiarity with WhatsApp Web API

### Fork and Clone

1. **Fork the repository** on GitHub
2. **Clone your fork** locally:

```bash
git clone https://github.com/YOUR-USERNAME/Whatsapp-template-bot.git
cd Whatsapp-template-bot
```

3. **Add upstream remote**:

```bash
git remote add upstream https://github.com/Enochthedev/Whatsapp-template-bot.git
```

4. **Install dependencies**:

```bash
npm install
```

5. **Set up environment**:

```bash
cp .env.example .env
# Edit .env with your configuration
```

6. **Build and run**:

```bash
npm run build
npm run dev
```

---

## Development Workflow

### 1. Create a Branch

Always create a new branch for your work:

```bash
# Update your main branch
git checkout main
git pull upstream main

# Create a new feature branch
git checkout -b feature/your-feature-name

# Or for bug fixes
git checkout -b fix/bug-description
```

### Branch Naming Convention

- `feature/` - New features
- `fix/` - Bug fixes
- `docs/` - Documentation changes
- `refactor/` - Code refactoring
- `test/` - Adding or updating tests
- `chore/` - Maintenance tasks

Examples:
- `feature/add-ai-integration`
- `fix/template-rendering-bug`
- `docs/update-api-guide`

### 2. Make Changes

- Write clean, readable code
- Follow the coding standards (see below)
- Add comments for complex logic
- Update documentation if needed
- Write or update tests

### 3. Test Your Changes

```bash
# Build TypeScript
npm run build

# Run the bot
npm run dev

# Run linter
npm run lint

# Format code
npm run format

# Run tests (if available)
npm test
```

### 4. Commit Your Changes

```bash
git add .
git commit -m "feat: add AI integration for chat responses"
```

### 5. Keep Your Branch Updated

```bash
git fetch upstream
git rebase upstream/main
```

### 6. Push Your Changes

```bash
git push origin feature/your-feature-name
```

### 7. Create a Pull Request

Go to GitHub and create a pull request from your fork to the main repository.

---

## Coding Standards

### TypeScript Guidelines

1. **Use TypeScript features**:
```typescript
// Good
interface User {
  name: string;
  age: number;
}

function greetUser(user: User): string {
  return `Hello, ${user.name}!`;
}

// Avoid
function greetUser(user: any): any {
  return `Hello, ${user.name}!`;
}
```

2. **Use async/await** instead of callbacks:
```typescript
// Good
async function fetchData(): Promise<Data> {
  const response = await api.get('/data');
  return response.data;
}

// Avoid
function fetchData(callback: Function) {
  api.get('/data', (err, response) => {
    callback(err, response.data);
  });
}
```

3. **Use const and let**, never var:
```typescript
// Good
const MAX_RETRIES = 3;
let retryCount = 0;

// Avoid
var retryCount = 0;
```

4. **Use template literals**:
```typescript
// Good
const message = `Hello, ${name}!`;

// Avoid
const message = 'Hello, ' + name + '!';
```

### Code Organization

1. **One class/interface per file**
2. **Group related functions together**
3. **Keep files under 500 lines**
4. **Use barrel exports** (index.ts) for directories

### Naming Conventions

```typescript
// Classes: PascalCase
class MessageHandler {}

// Interfaces: PascalCase with 'I' prefix (optional)
interface ITemplate {}
// or
interface Template {}

// Functions/Methods: camelCase
function parseCommand() {}

// Constants: UPPER_SNAKE_CASE
const MAX_RETRIES = 3;

// Variables: camelCase
let messageCount = 0;

// Private properties: prefix with underscore (optional)
private _sessionData: any;

// Boolean variables: use is/has/should prefix
const isValid = true;
const hasPermission = false;
const shouldRetry = true;
```

### Error Handling

```typescript
// Always handle errors
try {
  await riskyOperation();
} catch (error) {
  logger.error('Operation failed:', error);
  throw new AppError('Operation failed', 500);
}

// Use custom error classes
class AppError extends Error {
  constructor(public message: string, public statusCode: number) {
    super(message);
  }
}
```

### Logging

```typescript
// Use appropriate log levels
logger.error('Critical error occurred', error);
logger.warn('Potentially problematic situation');
logger.info('Informational message');
logger.debug('Detailed debug information');

// Include context
logger.info(`Message from ${phoneNumber}: ${message}`);
```

### Comments and Documentation

```typescript
/**
 * Renders a template with provided variables
 * @param name - Template name
 * @param variables - Key-value pairs for variable substitution
 * @returns Rendered template string or null if not found
 */
public renderTemplate(name: string, variables?: Record<string, string>): string | null {
  // Implementation
}

// Use inline comments for complex logic
// Check if user has exceeded rate limit
if (requestCount > MAX_REQUESTS) {
  return false;
}
```

### Formatting

We use Prettier for code formatting. Configuration is in `.prettierrc`:

```json
{
  "semi": true,
  "trailingComma": "es5",
  "singleQuote": true,
  "printWidth": 100,
  "tabWidth": 2
}
```

Format your code:

```bash
npm run format
```

### Linting

We use ESLint for code linting. Configuration is in `.eslintrc.json`.

Run linter:

```bash
npm run lint
```

---

## Commit Guidelines

We follow the [Conventional Commits](https://www.conventionalcommits.org/) specification.

### Commit Message Format

```
<type>(<scope>): <subject>

<body>

<footer>
```

### Types

- **feat**: New feature
- **fix**: Bug fix
- **docs**: Documentation changes
- **style**: Code style changes (formatting, etc.)
- **refactor**: Code refactoring
- **test**: Adding or updating tests
- **chore**: Maintenance tasks
- **perf**: Performance improvements

### Examples

```bash
# Simple commit
git commit -m "feat: add weather command"

# With scope
git commit -m "fix(template): resolve variable substitution bug"

# With body
git commit -m "feat: add AI integration

Integrated OpenAI API for intelligent chat responses.
Added new 'ai' and 'ask' commands for users.
Includes error handling and rate limiting."

# Breaking change
git commit -m "feat!: change command prefix from ! to /

BREAKING CHANGE: All commands now use / instead of !
Users need to update their command usage."
```

### Commit Message Rules

1. Use the imperative mood ("add" not "added" or "adds")
2. Don't capitalize the first letter
3. No period at the end of the subject line
4. Limit subject line to 50 characters
5. Separate subject from body with a blank line
6. Wrap body at 72 characters
7. Explain what and why, not how

---

## Pull Request Process

### Before Submitting

1. ✅ Code follows the style guidelines
2. ✅ Code builds without errors
3. ✅ All tests pass
4. ✅ Documentation is updated
5. ✅ Commits follow the commit guidelines
6. ✅ Branch is up to date with main

### Pull Request Template

When creating a PR, include:

```markdown
## Description
Brief description of the changes

## Type of Change
- [ ] Bug fix (non-breaking change which fixes an issue)
- [ ] New feature (non-breaking change which adds functionality)
- [ ] Breaking change (fix or feature that would cause existing functionality to not work as expected)
- [ ] Documentation update

## How Has This Been Tested?
Describe the tests you ran to verify your changes

## Checklist
- [ ] My code follows the style guidelines of this project
- [ ] I have performed a self-review of my own code
- [ ] I have commented my code, particularly in hard-to-understand areas
- [ ] I have made corresponding changes to the documentation
- [ ] My changes generate no new warnings
- [ ] I have added tests that prove my fix is effective or that my feature works
- [ ] New and existing unit tests pass locally with my changes

## Screenshots (if applicable)
Add screenshots to help explain your changes

## Additional Notes
Any additional information or context
```

### Review Process

1. **Automated checks** will run on your PR
2. **Maintainers** will review your code
3. Address any **requested changes**
4. Once approved, your PR will be **merged**

### Getting Your PR Merged Faster

- Keep PRs small and focused
- Write clear descriptions
- Respond promptly to feedback
- Be patient and respectful

---

## Testing

### Writing Tests

Create test files in `tests/` directory:

```typescript
// tests/utils/helpers.test.ts
import { parseCommand } from '../../src/utils/helpers';

describe('parseCommand', () => {
  it('should parse command with prefix', () => {
    const result = parseCommand('!help me', '!');
    expect(result).toEqual({
      command: 'help',
      args: ['me']
    });
  });

  it('should return null for non-command messages', () => {
    const result = parseCommand('Hello world', '!');
    expect(result).toBeNull();
  });
});
```

### Running Tests

```bash
npm test
npm run test:watch
npm run test:coverage
```

---

## Documentation

### What to Document

- New features
- API changes
- Configuration options
- Breaking changes
- Migration guides

### Where to Document

- **README.md** - Getting started, basic usage
- **docs/DEVELOPER_GUIDE.md** - Development details
- **docs/ARCHITECTURE.md** - System design
- **docs/INTEGRATIONS.md** - Integration examples
- **docs/DEPLOYMENT.md** - Deployment instructions
- **Code comments** - Complex logic, algorithms

### Documentation Style

- Use clear, simple language
- Include code examples
- Add diagrams where helpful
- Keep it up to date

---

## Issue Reporting

### Before Creating an Issue

1. **Search existing issues** to avoid duplicates
2. **Check documentation** for solutions
3. **Try the latest version** to see if it's fixed

### Creating a Good Issue

Include:

1. **Clear title** that summarizes the issue
2. **Description** of what happened vs. what you expected
3. **Steps to reproduce** the issue
4. **Environment details** (OS, Node.js version, etc.)
5. **Error messages or logs**
6. **Screenshots** if applicable

### Issue Template

```markdown
## Description
A clear description of the issue

## Steps to Reproduce
1. Go to '...'
2. Execute command '...'
3. See error

## Expected Behavior
What you expected to happen

## Actual Behavior
What actually happened

## Environment
- OS: [e.g., Ubuntu 22.04]
- Node.js version: [e.g., 18.0.0]
- Bot version: [e.g., 1.0.0]

## Error Messages
```
Paste error messages here
```

## Additional Context
Any other relevant information
```

---

## Community

### Getting Help

- **GitHub Issues** - Report bugs or request features
- **Discussions** - Ask questions, share ideas
- **Documentation** - Check the docs first

### Contributing Ideas

We welcome contributions of all kinds:

- 🐛 **Bug fixes**
- ✨ **New features**
- 📝 **Documentation improvements**
- 🧪 **Test coverage**
- 🎨 **UI/UX improvements**
- 🌍 **Translations**
- 📦 **Dependency updates**

### Recognition

Contributors will be:
- Listed in the README
- Mentioned in release notes
- Part of our community

---

## Questions?

If you have questions about contributing, feel free to:

- Open a discussion on GitHub
- Check existing issues and PRs
- Read the documentation

Thank you for contributing to the WhatsApp Template Bot! 🎉

---

## License

By contributing, you agree that your contributions will be licensed under the MIT License.
