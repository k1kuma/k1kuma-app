'use client'

import { useState, useRef, useEffect, FormEvent } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import DOMPurify from 'isomorphic-dompurify'
import { useLocale, useTranslations } from 'next-intl'
import { ChatMessage, ErrorCode, MAX_MESSAGE_LENGTH, STORAGE_KEY, conversationMessages, isErrorCode, restoreMessages } from '@/lib/chat'

// Constants
const REQUEST_TIMEOUT = 30000 // 30 seconds
const INITIAL_MESSAGE: ChatMessage = { kind: 'greeting' }

// Component to render message content with markdown support
function MessageContent({ content }: { content: string }) {
  // Sanitize content before rendering
  const sanitizedContent = DOMPurify.sanitize(content)
  
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        // Custom link styling
        a: ({ node, ...props }) => (
          <a
            {...props}
            target="_blank"
            rel="noopener noreferrer"
            className="text-terminal-accent underline hover:text-terminal-green transition-colors"
          />
        ),
        // Custom code block styling
        code: ({ node, className, children, ...props }) => {
          const inline = !className
          return inline ? (
            <code
              {...props}
              className="bg-terminal-green/10 text-terminal-green px-1 py-0.5 rounded text-xs"
            >
              {children}
            </code>
          ) : (
            <code
              {...props}
              className="block bg-terminal-bg/50 border border-terminal-green/20 text-terminal-text p-2 rounded text-xs overflow-x-auto"
            >
              {children}
            </code>
          )
        },
        // Custom list styling
        ul: ({ node, ...props }) => (
          <ul {...props} className="list-disc list-inside space-y-1 my-2" />
        ),
        ol: ({ node, ...props }) => (
          <ol {...props} className="list-decimal list-inside space-y-1 my-2" />
        ),
        // Custom heading styling
        h1: ({ node, ...props }) => (
          <h1 {...props} className="text-lg font-bold text-terminal-green mt-3 mb-2" />
        ),
        h2: ({ node, ...props }) => (
          <h2 {...props} className="text-base font-bold text-terminal-green mt-2 mb-1" />
        ),
        h3: ({ node, ...props }) => (
          <h3 {...props} className="text-sm font-bold text-terminal-cyan mt-2 mb-1" />
        ),
        // Custom paragraph styling
        p: ({ node, ...props }) => (
          <p {...props} className="my-1" />
        ),
        // Custom blockquote styling
        blockquote: ({ node, ...props }) => (
          <blockquote
            {...props}
            className="border-l-2 border-terminal-green/50 pl-3 italic text-terminal-text/80 my-2"
          />
        ),
        // Custom table styling
        table: ({ node, ...props }) => (
          <div className="overflow-x-auto my-2">
            <table {...props} className="border border-terminal-green/20 text-xs" />
          </div>
        ),
        th: ({ node, ...props }) => (
          <th {...props} className="border border-terminal-green/20 px-2 py-1 bg-terminal-green/10" />
        ),
        td: ({ node, ...props }) => (
          <td {...props} className="border border-terminal-green/20 px-2 py-1" />
        ),
      }}
    >
      {sanitizedContent}
    </ReactMarkdown>
  )
}

export default function ChatInterface() {
  const t = useTranslations('chat')
  const locale = useLocale()
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE])
  const [hasLoadedMessages, setHasLoadedMessages] = useState(false)
  const [storageError, setStorageError] = useState(false)

  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [validationCount, setValidationCount] = useState<number | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const abortControllerRef = useRef<AbortController | null>(null)

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const restored = restoreMessages(JSON.parse(saved))
        setMessages(restored.length ? restored : [INITIAL_MESSAGE])
      }
    } catch (error) {
      console.error('Unable to restore chat history:', error)
      setStorageError(true)
    }
    setHasLoadedMessages(true)
    return () => abortControllerRef.current?.abort()
  }, [])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  // Save messages to localStorage whenever they change
  useEffect(() => {
    if (hasLoadedMessages && messages.length > 0) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 2, messages }))
      } catch (error) {
        console.error('Unable to save chat history:', error)
        setStorageError(true)
      }
    }
  }, [hasLoadedMessages, messages])

  const suggestedQuestions = [
    t('questions.role'),
    t('questions.fintech'),
    t('questions.technologies'),
    t('questions.background'),
  ]

  const clearConversation = () => {
    abortControllerRef.current?.abort()
    setMessages([INITIAL_MESSAGE])
    setInput('')
    setValidationCount(null)
  }

  const getErrorMessage = (code: ErrorCode): string => t(`errors.${code}`, { limit: MAX_MESSAGE_LENGTH })

  const retryMessage = async (messageIndex: number) => {
    // Find the user message that caused the error
    if (isLoading || messageIndex === 0 || messages[messageIndex].kind !== 'error') return

    const userMessage = messages[messageIndex - 1]
    if (userMessage.kind !== 'conversation' || userMessage.role !== 'user') return

    // Remove the error message
    const newMessages = messages.slice(0, messageIndex)
    setMessages(newMessages)
    
    // Retry sending the message
    await sendMessage(newMessages)
  }

  const sendMessage = async (currentMessages: ChatMessage[]) => {
    setIsLoading(true)
    setValidationCount(null)

    // Create abort controller for timeout
    const controller = new AbortController()
    abortControllerRef.current = controller
    const timeoutId = setTimeout(() => {
      controller.abort()
    }, REQUEST_TIMEOUT)

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          locale,
          messages: conversationMessages(currentMessages),
        }),
        signal: controller.signal,
      })

      const data: unknown = await response.json()
      if (!response.ok) {
        if (!data || typeof data !== 'object' || !('code' in data) || !isErrorCode(data.code)) {
          throw new Error(`Unexpected chat error response: ${response.status}`)
        }
        setMessages([...currentMessages, { kind: 'error', code: data.code }])
        return
      }

      if (!data || typeof data !== 'object' || !('message' in data) || typeof data.message !== 'string' || !data.message.trim()) {
        throw new Error('Invalid chat response')
      }
      if (!controller.signal.aborted) {
        setMessages([...currentMessages, { kind: 'conversation', role: 'assistant', content: data.message }])
      }
    } catch (error: unknown) {
      console.error('Error:', error)
      setMessages(current => current === currentMessages
        ? [...currentMessages, { kind: 'error', code: error instanceof Error && error.name === 'AbortError' ? 'TIMEOUT' : 'NETWORK' }]
        : current)
    } finally {
      clearTimeout(timeoutId)
      abortControllerRef.current = null
      setIsLoading(false)
      inputRef.current?.focus()
    }
  }

  const handleSubmit = async (e: FormEvent | null, question: string | null = null) => {
    e?.preventDefault()
    const userMessage = question || input.trim()

    // Client-side validation
    if (!userMessage) return

    if (userMessage.length > MAX_MESSAGE_LENGTH) {
      setValidationCount(userMessage.length)
      return
    }

    if (isLoading) return

    // Add user message
    const newMessages: ChatMessage[] = [...messages, { kind: 'conversation', role: 'user', content: userMessage }]
    setMessages(newMessages)
    setInput('')
    setValidationCount(null)

    await sendMessage(newMessages)
  }

  const charCount = input.length
  const isOverLimit = charCount > MAX_MESSAGE_LENGTH
  const charCountColor = isOverLimit
    ? 'text-red-500'
    : charCount > MAX_MESSAGE_LENGTH * 0.9
    ? 'text-terminal-yellow'
    : 'text-terminal-text/40'

  return (
    <div className="flex flex-col h-[600px] border border-terminal-green/30 rounded-lg bg-terminal-bg/50 backdrop-blur-sm shadow-2xl">
      {storageError && <p role="alert" className="px-4 py-2 text-xs text-terminal-yellow">{t('errors.STORAGE')}</p>}
      {/* Header with Clear Button */}
      {messages.length > 1 && (
        <div className="border-b border-terminal-green/20 px-4 py-2 flex justify-between items-center">
          <span className="text-xs text-terminal-text/50">
            {t('messageCount', { count: conversationMessages(messages).length })}
          </span>
          <button
            onClick={clearConversation}
            disabled={isLoading}
            className="text-xs px-3 py-1 text-terminal-yellow/80 hover:text-terminal-yellow border border-terminal-yellow/30 hover:border-terminal-yellow/50 rounded transition-colors"
          >
            {t('clear')}
          </button>
        </div>
      )}

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin">
        <AnimatePresence initial={false}>
          {messages.map((message, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className={`flex ${message.kind === 'conversation' && message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] md:max-w-[75%] rounded-lg px-4 py-3 ${
                  message.kind === 'conversation' && message.role === 'user'
                    ? 'bg-terminal-green/20 text-terminal-text border border-terminal-green/30'
                    : message.kind === 'error'
                    ? 'bg-red-900/20 text-terminal-text border border-red-500/30'
                    : 'bg-terminal-bg border border-terminal-cyan/20 text-terminal-text'
                }`}
              >
                {(message.kind === 'greeting' || (message.kind === 'conversation' && message.role === 'assistant')) && (
                  <span className="text-terminal-cyan text-xs font-bold">k1kuma-bot:</span>
                )}
                {message.kind === 'error' && (
                  <span className="text-red-400 text-xs font-bold">{t('error')}</span>
                )}
                <div className="text-sm mt-1 whitespace-pre-wrap leading-relaxed">
                  <MessageContent content={message.kind === 'greeting' ? t('greeting') : message.kind === 'error' ? getErrorMessage(message.code) : message.content} />
                </div>
                {/* Retry button for error messages */}
                {message.kind === 'error' && (
                  <button
                    onClick={() => retryMessage(index)}
                    disabled={isLoading}
                    className="mt-2 text-xs px-3 py-1 bg-terminal-yellow/20 text-terminal-yellow border border-terminal-yellow/30 rounded hover:bg-terminal-yellow/30 transition-colors"
                  >
                    {t('retry')}
                  </button>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex justify-start"
            role="status"
            aria-label={t('loading')}
          >
            <div className="bg-terminal-bg border border-terminal-cyan/20 rounded-lg px-4 py-3">
              <div className="flex space-x-2">
                <div className="w-2 h-2 bg-terminal-cyan rounded-full animate-bounce" />
                <div className="w-2 h-2 bg-terminal-cyan rounded-full animate-bounce [animation-delay:0.2s]" />
                <div className="w-2 h-2 bg-terminal-cyan rounded-full animate-bounce [animation-delay:0.4s]" />
              </div>
            </div>
          </motion.div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Questions - Only show at start */}
      {messages.length === 1 && (
        <div className="px-4 pb-3">
          <p className="text-xs text-terminal-text/50 mb-2">{t('tryAsking')}</p>
          <div className="flex flex-wrap gap-2">
            {suggestedQuestions.map((question, index) => (
              <button
                key={index}
                onClick={(e) => handleSubmit(e, question)}
                disabled={isLoading}
                className="text-xs px-3 py-1.5 rounded border border-terminal-green/30 text-terminal-green/80 hover:bg-terminal-green/10 hover:text-terminal-green transition-colors"
              >
                {question}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input Form */}
      <form onSubmit={handleSubmit} className="border-t border-terminal-green/20 p-4">
        {/* Validation error message */}
        {validationCount !== null && (
          <div className="mb-2 text-xs text-red-400 bg-red-900/20 border border-red-500/30 rounded px-3 py-1.5">
            {t('tooLong', { count: validationCount, limit: MAX_MESSAGE_LENGTH })}
          </div>
        )}

        <div className="flex items-center space-x-2">
          <span className="text-terminal-green text-sm shrink-0">❯</span>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t('placeholder')}
            aria-label={t('inputLabel')}
            disabled={isLoading}
            className="flex-1 min-w-0 bg-transparent border-none outline-none text-terminal-text placeholder-terminal-text/30 text-sm disabled:opacity-50"
            autoFocus
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim() || isOverLimit}
            className="px-4 py-2 bg-terminal-green/20 text-terminal-green rounded border border-terminal-green/30 hover:bg-terminal-green/30 disabled:opacity-30 disabled:cursor-not-allowed transition-colors text-sm font-medium"
          >
            {t('send')}
          </button>
        </div>

        {/* Character counter */}
        {input.length > 0 && (
          <div className={`mt-2 text-xs ${charCountColor} text-right`}>
            {charCount}/{MAX_MESSAGE_LENGTH}
          </div>
        )}
      </form>
    </div>
  )
}
