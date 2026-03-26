# Smart Code Reviewer

A React + TypeScript frontend app that sends user-submitted code to a Hugging Face model and displays a structured code review:

- Score out of 10
- 3–5 improvement suggestions
- One positive note
- Optional refactored snippet

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Add environment variables:

   ```bash
   cp .env.example .env
   ```

3. Edit `.env` and set your Hugging Face token:

   ```env
   VITE_HF_API_KEY=your_huggingface_api_key
   VITE_HF_MODEL=openai/gpt-oss-120b:fastest
   VITE_HF_MODELS=openai/gpt-oss-120b:fastest,deepseek-ai/DeepSeek-R1:fastest,Qwen/Qwen2.5-Coder-32B-Instruct:fastest
   ```

`VITE_HF_MODELS` is optional and enables automatic fallback if one model returns `404`, `429`, or `503`.

## Run

```bash
npm run dev
```

The app sends requests to `https://router.huggingface.co/v1/chat/completions` using router-compatible chat model IDs.
If you keep seeing `404`, use currently listed model IDs from `https://router.huggingface.co/v1/models`.

## Build

```bash
npm run build
```

For production deployments, use a backend or serverless proxy to keep your API key private and avoid client-side CORS/token exposure.
