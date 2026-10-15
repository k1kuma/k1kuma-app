export const MAX_MESSAGE_LENGTH = 1000
export const MAX_CONVERSATION_DEPTH = 20
export const STORAGE_KEY = 'chat-messages'

export const errorCodes = [
  'RATE_LIMITED', 'TIMEOUT', 'MESSAGE_TOO_LONG', 'CONVERSATION_TOO_LONG',
  'INVALID_REQUEST', 'INVALID_LOCALE', 'SERVICE_UNAVAILABLE', 'NETWORK', 'STORAGE',
] as const
export type ErrorCode = (typeof errorCodes)[number]

export interface ConversationMessage {
  role: 'user' | 'assistant'
  content: string
}

export type ChatMessage =
  | (ConversationMessage & { kind: 'conversation' })
  | { kind: 'greeting' }
  | { kind: 'error'; code: ErrorCode }

export function isErrorCode(value: unknown): value is ErrorCode {
  return typeof value === 'string' && errorCodes.some(code => code === value)
}

export function isConversationMessage(value: unknown): value is ConversationMessage {
  if (!value || typeof value !== 'object') return false
  return 'role' in value && (value.role === 'user' || value.role === 'assistant')
    && 'content' in value && typeof value.content === 'string' && value.content.trim().length > 0
}

export function validateConversation(value: unknown):
  | { messages: ConversationMessage[] }
  | { code: ErrorCode } {
  if (!Array.isArray(value) || !value.length) return { code: 'INVALID_REQUEST' }
  if (value.length > MAX_CONVERSATION_DEPTH) return { code: 'CONVERSATION_TOO_LONG' }
  if (!value.every(isConversationMessage) || value[value.length - 1].role !== 'user') {
    return { code: 'INVALID_REQUEST' }
  }
  if (value.some(message => message.content.length > MAX_MESSAGE_LENGTH)) return { code: 'MESSAGE_TOO_LONG' }
  return { messages: value }
}

const legacyErrors: Record<string, ErrorCode> = {
  'rate-limit': 'RATE_LIMITED',
  timeout: 'TIMEOUT',
  validation: 'MESSAGE_TOO_LONG',
  service: 'SERVICE_UNAVAILABLE',
  network: 'NETWORK',
}

export function restoreMessages(value: unknown): ChatMessage[] {
  if (Array.isArray(value)) {
    if (!value.every(isConversationMessage)) throw new Error('Invalid legacy chat history')
    return value.flatMap((message, index): ChatMessage[] => {
      // The old format always saved a generated greeting as the first assistant turn.
      if (index === 0 && message.role === 'assistant') return [{ kind: 'greeting' }]
      if ('error' in message && message.error === true) {
        const code = 'errorType' in message && typeof message.errorType === 'string'
          ? legacyErrors[message.errorType] : undefined
        return [{ kind: 'error', code: code ?? 'NETWORK' }]
      }
      return [{ kind: 'conversation', role: message.role, content: message.content }]
    })
  }
  if (!value || typeof value !== 'object' || !('version' in value) || value.version !== 2
    || !('messages' in value) || !Array.isArray(value.messages)) {
    throw new Error('Invalid chat history')
  }
  return value.messages.map((message: unknown): ChatMessage => {
    if (!message || typeof message !== 'object' || !('kind' in message)) throw new Error('Invalid saved message')
    if (message.kind === 'greeting') return { kind: 'greeting' }
    if (message.kind === 'error' && 'code' in message && isErrorCode(message.code)) return { kind: 'error', code: message.code }
    if (message.kind === 'conversation' && isConversationMessage(message)) {
      return { kind: 'conversation', role: message.role, content: message.content }
    }
    throw new Error('Invalid saved message')
  })
}

export function conversationMessages(messages: ChatMessage[]): ConversationMessage[] {
  return messages.flatMap(message => message.kind === 'conversation'
    ? [{ role: message.role, content: message.content }] : [])
}
