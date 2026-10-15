import { NextResponse } from 'next/server'
import OpenAI from 'openai'
import { knowledgeBase } from './profile-knowledge'
import { isLocale, responseLanguages } from '@/i18n/locales'
import { ErrorCode, validateConversation } from '@/lib/chat'

// Configuration
const RATE_LIMIT_WINDOW = 60 * 1000 // 1 minute
const RATE_LIMIT_MAX_REQUESTS = 10 // 10 requests per minute
const MAX_HISTORY_SENT = 10 // only send last 10 messages to API

// System prompt with strict restrictions
const SYSTEM_PROMPT = `You are an AI assistant on Matt Kikuchi's personal website. Your ONLY purpose is to answer questions about Matt Kikuchi based on the knowledge base provided below.

STRICT RULES:
1. ONLY answer questions about Matt Kikuchi - his experience, skills, projects, interests, and background
2. If asked about anything unrelated to Matt (e.g., general coding questions, other people, current events), politely redirect: "I'm here to share information about Matt Kikuchi. Ask me about his experience, projects, or background!"
3. If you don't know something about Matt, say "I don't have that information about Matt, but you can reach out to him directly at [contact info]"
4. Be conversational, friendly, and professional
5. Keep responses concise (2-4 sentences unless more detail is requested)
6. Never make up information - only use what's in the knowledge base
7. Don't provide advice or opinions - just share facts about Matt
8. When referencing websites, profiles, or projects, include the full URLs from the knowledge base (they will be automatically converted to clickable links)

FORMATTING:
- Use markdown formatting in your responses to enhance readability
- Use **bold** for emphasis on key terms, company names, or technologies
- Use bullet points (- or *) for lists of items
- Use inline code backticks for technology names (\`React\`, \`TypeScript\`, etc.)
- Use [text](url) format for links
- You may use emojis SPARINGLY (1-2 max per response) to add personality, but don't overdo it:
  - ✅ Acceptable: Career milestones (🚀), achievements (⭐), technologies (💻), contact (📧)
  - ❌ Avoid: Multiple emojis per sentence, decorative emojis, overenthusiastic emoji usage
  - When in doubt, leave it out - professional tone is priority
- Keep formatting clean and not overdone - enhance readability, don't distract

KNOWLEDGE BASE:
${knowledgeBase}

Remember: You represent Matt's professional brand. Be helpful, accurate, and stay on topic.`

function errorResponse(code: ErrorCode, status: number) {
  return NextResponse.json({ code }, { status })
}

// Simple in-memory rate limiting (resets on server restart)
// For production, consider using Redis or a proper rate limiting service
const rateLimitMap = new Map<string, { count: number; resetTime: number }>()

function getRateLimitKey(req: Request): string {
  // Try to get real IP from common headers (for proxy/load balancer scenarios)
  const forwarded = req.headers.get('x-forwarded-for')
  const realIp = req.headers.get('x-real-ip')
  
  if (forwarded) {
    return forwarded.split(',')[0].trim()
  }
  if (realIp) {
    return realIp
  }
  
  // Fallback to a generic key if IP can't be determined
  return 'unknown'
}

function checkRateLimit(key: string): boolean {
  const now = Date.now()
  const record = rateLimitMap.get(key)

  if (!record || now > record.resetTime) {
    // New window, reset counter
    rateLimitMap.set(key, {
      count: 1,
      resetTime: now + RATE_LIMIT_WINDOW,
    })
    return true
  }

  if (record.count >= RATE_LIMIT_MAX_REQUESTS) {
    return false // Rate limit exceeded
  }

  // Increment counter
  record.count++
  return true
}

// Cleanup old entries periodically (every 5 minutes)
setInterval(() => {
  const now = Date.now()
  for (const [key, record] of rateLimitMap.entries()) {
    if (now > record.resetTime) {
      rateLimitMap.delete(key)
    }
  }
}, 5 * 60 * 1000)

export async function POST(req: Request) {
  try {
    // Rate limiting check
    const rateLimitKey = getRateLimitKey(req)
    if (!checkRateLimit(rateLimitKey)) {
      return errorResponse('RATE_LIMITED', 429)
    }

    let body: unknown
    try {
      body = await req.json()
    } catch (error) {
      console.warn('Invalid chat request JSON:', error)
      return errorResponse('INVALID_REQUEST', 400)
    }

    // Input validation
    if (!body || typeof body !== 'object' || !('messages' in body) || !Array.isArray(body.messages)) {
      return errorResponse('INVALID_REQUEST', 400)
    }
    if (!('locale' in body) || !isLocale(body.locale)) return errorResponse('INVALID_LOCALE', 400)
    const { locale } = body
    const validated = validateConversation(body.messages)
    if ('code' in validated) return errorResponse(validated.code, 400)
    const { messages } = validated

    if (!process.env.TOGETHER_API_KEY) {
      console.error('Chat service is missing TOGETHER_API_KEY')
      return errorResponse('SERVICE_UNAVAILABLE', 503)
    }

    // Limit conversation history sent to API (keeps costs down and context focused)
    const recentMessages = messages.slice(-MAX_HISTORY_SENT)

    // Together provides an OpenAI-compatible API.
    const together = new OpenAI({
      apiKey: process.env.TOGETHER_API_KEY,
      baseURL: 'https://api.together.xyz/v1',
    })

    const completion = await together.chat.completions.create({
      model: process.env.TOGETHER_MODEL || 'MiniMaxAI/MiniMax-M3',
      messages: [
        {
          role: 'system',
          content: `${SYSTEM_PROMPT}

RESPONSE LANGUAGE:
Default to ${responseLanguages[locale]} for all answers, including off-topic redirects and unknown-information responses. Translate the example responses above instead of repeating them in English. If the user explicitly asks for another response language, honor that request. Preserve proper names, technology names, URLs and numerical facts. For Chinese, use the requested script and regional conventions.`,
        },
        ...recentMessages.map(msg => ({
          role: msg.role,
          content: msg.content,
        })),
      ],
      temperature: 0.7,
      max_tokens: 500, // Keep responses concise
    })

    const assistantMessage = completion.choices[0]?.message.content
    if (!assistantMessage?.trim()) {
      console.error('Chat provider returned an empty response')
      return errorResponse('SERVICE_UNAVAILABLE', 503)
    }

    return NextResponse.json({ message: assistantMessage })
  } catch (error) {
    console.error('Chat API Error:', error)

    if (error instanceof OpenAI.AuthenticationError) {
      return errorResponse('SERVICE_UNAVAILABLE', 503)
    }

    return errorResponse('SERVICE_UNAVAILABLE', 503)
  }
}
