import axios from 'axios'

export type ReviewResponse = {
  score: number
  improvements: string[]
  positive: string
  refactored_code?: string
}

const DEFAULT_MODELS = [
  'openai/gpt-oss-120b:fastest',
  'deepseek-ai/DeepSeek-R1:fastest',
  'Qwen/Qwen2.5-Coder-32B-Instruct:fastest',
  'meta-llama/Llama-3.1-8B-Instruct:fastest',
]

function getModelCandidates(): string[] {
  const envModels = import.meta.env.VITE_HF_MODELS
  if (typeof envModels === 'string' && envModels.trim()) {
    const parsed = envModels
      .split(',')
      .map((model) => model.trim())
      .filter(Boolean)

    if (parsed.length > 0) {
      return parsed
    }
  }

  const singleModel = import.meta.env.VITE_HF_MODEL
  if (typeof singleModel === 'string' && singleModel.trim()) {
    return [singleModel.trim(), ...DEFAULT_MODELS.filter((model) => model !== singleModel.trim())]
  }

  return DEFAULT_MODELS
}

function getApiUrl(): string {
  return 'https://router.huggingface.co/v1/chat/completions'
}

const SYSTEM_PROMPT = `You are a senior software engineer and expert code reviewer with 10+ years of experience.

Your task is to review the provided code strictly based on:

1. Readability
2. Structure and organization
3. Maintainability
4. Best practices
5. Performance (if applicable)

Be precise, professional, and constructive.

Return your response in the following JSON format ONLY:

{
  "score": number (0-10),
  "improvements": [
    "Improvement 1",
    "Improvement 2",
    "Improvement 3"
  ],
  "positive": "One positive observation",
  "refactored_code": "Improved version of the code (if applicable)"
}

Rules:
- Do NOT explain outside JSON
- Keep suggestions concise and actionable
- Avoid generic advice
- If code is very good, still suggest minor improvements
- Score must reflect real quality (not always high)`

function buildPrompt(userCode: string): string {
  return `${SYSTEM_PROMPT}

Now review the following code:

<CODE>
${userCode}
</CODE>`
}

function extractGeneratedText(data: unknown): string {
  if (
    data &&
    typeof data === 'object' &&
    'choices' in data &&
    Array.isArray((data as { choices: unknown }).choices)
  ) {
    const firstChoice = (data as { choices: Array<{ message?: { content?: unknown } }> }).choices[0]
    const content = firstChoice?.message?.content

    if (typeof content === 'string') {
      return content
    }

    if (Array.isArray(content)) {
      return content
        .map((part) => {
          if (part && typeof part === 'object' && 'type' in part && (part as { type: unknown }).type === 'text') {
            return String((part as { text?: unknown }).text ?? '')
          }
          return ''
        })
        .join('')
    }
  }

  if (Array.isArray(data) && data[0] && typeof data[0] === 'object' && 'generated_text' in data[0]) {
    return String((data[0] as { generated_text: unknown }).generated_text ?? '')
  }

  if (data && typeof data === 'object' && 'generated_text' in data) {
    return String((data as { generated_text: unknown }).generated_text ?? '')
  }

  if (data && typeof data === 'object' && 'error' in data) {
    throw new Error(String((data as { error: unknown }).error ?? 'Unknown API error'))
  }

  return ''
}

function extractJsonBlock(text: string): string {
  const start = text.indexOf('{')
  const end = text.lastIndexOf('}')

  if (start === -1 || end === -1 || end <= start) {
    throw new Error('AI response did not include valid JSON.')
  }

  return text.slice(start, end + 1)
}

function normalizeResponse(payload: ReviewResponse): ReviewResponse {
  const score = Number.isFinite(payload.score)
    ? Math.max(0, Math.min(10, Number(payload.score)))
    : 0

  const improvements = Array.isArray(payload.improvements)
    ? payload.improvements.map((item) => String(item)).slice(0, 5)
    : []

  const positive = payload.positive ? String(payload.positive) : 'Good effort and clear intent in the code.'
  const refactoredCode = payload.refactored_code ? String(payload.refactored_code) : undefined

  return {
    score,
    improvements,
    positive,
    refactored_code: refactoredCode,
  }
}

export async function reviewCode(code: string): Promise<ReviewResponse> {
  const apiKey = import.meta.env.VITE_HF_API_KEY

  if (!apiKey) {
    throw new Error('Missing Hugging Face API key. Add VITE_HF_API_KEY in your .env file.')
  }

  const prompt = buildPrompt(code)
  const modelCandidates = getModelCandidates()
  const errors: string[] = []

  for (const modelName of modelCandidates) {
    try {
      const { data } = await axios.post(
        getApiUrl(),
        {
          model: modelName,
          messages: [
            {
              role: 'user',
              content: prompt,
            },
          ],
          temperature: 0.2,
          max_tokens: 500,
          stream: false,
        },
        {
          headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
          timeout: 60000,
        },
      )

      const generatedText = extractGeneratedText(data)
      const jsonBlock = extractJsonBlock(generatedText)
      const parsed = JSON.parse(jsonBlock) as ReviewResponse

      return normalizeResponse(parsed)
    } catch (caughtError) {
      if (axios.isAxiosError(caughtError)) {
        const status = caughtError.response?.status
        const serverMessage =
          caughtError.response?.data && typeof caughtError.response.data === 'object' && 'error' in caughtError.response.data
            ? String((caughtError.response.data as { error: unknown }).error ?? '')
            : ''
        errors.push(`${modelName}: ${status ?? 'request_failed'}${serverMessage ? ` (${serverMessage})` : ''}`)

        if (status === 404 || status === 503 || status === 429) {
          continue
        }
      } else if (caughtError instanceof Error) {
        errors.push(`${modelName}: ${caughtError.message}`)
      } else {
        errors.push(`${modelName}: unknown_error`)
      }
    }
  }

  throw new Error(
    `All configured Hugging Face models failed. ${errors.join(' | ')}. ` +
      'Tip: use router-compatible chat models (for example openai/gpt-oss-120b:fastest) or set VITE_HF_MODELS from https://router.huggingface.co/v1/models.',
  )
}
