# Smart Code Reviewer - How It Works

## Overview

Smart Code Reviewer is a frontend React app that analyzes code quality using Hugging Face AI models.

## User Flow

1. Open the app.
2. Paste or type code into the input area.
3. Click **Review Code**.
4. Wait for the AI response.
5. Read the review output:
   - Score out of 10
   - 3-5 improvements
   - 1 positive note
   - Optional refactored code

## Review Criteria

The AI reviews code based on:

- Readability
- Structure and organization
- Maintainability
- Best practices
- Performance (when applicable)

## Technical Flow

1. Frontend sends your code and prompt to Hugging Face Router API.
2. The app requests a chat completion response.
3. Response is parsed as JSON.
4. The result is normalized and displayed in the UI.

## Error Handling

- Missing API key -> shows a clear setup error.
- Model unavailable -> fallback models are attempted automatically.
- Invalid AI format -> shows an error if JSON output is not usable.

## Configuration

Environment variables:

- `VITE_HF_API_KEY` - Hugging Face token
- `VITE_HF_MODEL` - Primary model
- `VITE_HF_MODELS` - Comma-separated fallback models

## Notes

- This project is frontend-only.
- In production, use a backend proxy to protect API keys.
