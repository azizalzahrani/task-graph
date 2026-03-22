# Contributing to TaskGraph

Thanks for contributing.

## Before You Start

- Use the issue templates for bugs and feature requests.
- Keep changes focused. Large refactors should start with an issue or discussion first.
- Never commit secrets, API keys, or real Firebase credentials.

## Local Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a local env file:

   ```bash
   cp .env.example .env.local
   ```

3. Add your Gemini API key to `.env.local`.

4. Start the app:

   ```bash
   npm run dev
   ```

5. Verify the production build before opening a pull request:

   ```bash
   npm run build
   ```

## Pull Request Guidelines

- Keep the PR title and summary clear.
- Include screenshots for UI changes.
- Update docs when behavior, setup, or configuration changes.
- Make sure `npm run build` passes locally.
- Use the PR template and fill in verification notes.

## Commit Style

Short conventional-style commits are preferred. Examples:

- `docs: improve setup instructions`
- `fix: handle missing Firebase config`
- `chore: add CI workflow`

## Code Style

- Follow the existing Angular and TypeScript patterns in the repo.
- Prefer small, readable changes over broad rewrites.
- Preserve bilingual behavior for English and Arabic UI changes.
