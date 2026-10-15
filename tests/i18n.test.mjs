import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { createTranslator } from 'next-intl'
import ts from 'typescript'

async function loadTypescript(path) {
  const source = await readFile(new URL(path, import.meta.url), 'utf8')
  const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2020 } })
  return import(`data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`)
}

const { locales, isLocale, responseLanguages, normalizeBrowserLanguages } = await loadTypescript('../i18n/locales.ts')
const { conversationMessages, restoreMessages, isConversationMessage, validateConversation, MAX_MESSAGE_LENGTH, MAX_CONVERSATION_DEPTH } = await loadTypescript('../lib/chat.ts')

async function catalog(locale) {
  return JSON.parse(await readFile(new URL(`../messages/${locale}.json`, import.meta.url), 'utf8'))
}

function leaves(value, prefix = '') {
  return Object.fromEntries(Object.entries(value).flatMap(([key, child]) => {
    const path = prefix ? `${prefix}.${key}` : key
    return typeof child === 'string' ? [[path, child]] : Object.entries(leaves(child, path))
  }))
}

function placeholders(message) {
  return [...new Set([...message.matchAll(/\{(\w+)(?:\s*[,}])/g)].map(match => match[1]))].sort()
}

function tags(message) {
  return [...new Set([...message.matchAll(/<(\w+)>/g)].map(match => match[1]))].sort()
}

const english = leaves(await catalog('en'))

for (const locale of locales) {
  test(`${locale}: complete catalog, compatible placeholders and renderable messages`, async () => {
    const messages = await catalog(locale)
    const translated = leaves(messages)
    assert.deepEqual(Object.keys(translated).sort(), Object.keys(english).sort())
    const t = createTranslator({
      locale,
      messages,
      onError(error) { throw error },
    })
    for (const [key, source] of Object.entries(english)) {
      const message = translated[key]
      assert.ok(message.trim(), `${key} is empty`)
      assert.deepEqual(placeholders(message), placeholders(source), `${key}: placeholders`)
      assert.deepEqual(tags(message), tags(source), `${key}: rich text tags`)
      if (key.startsWith('about.') || key.startsWith('portfolio.')) {
        const numbers = text => (text.match(/\d+(?:[,. \u00a0\u202f]\d{3})*(?:K| mil)?/g) ?? [])
          .map(number => Number(number.replace(/(?:[,. \u00a0\u202fK]|mil)/g, '')) * (/(?:K|mil)$/.test(number) ? 1000 : 1))
          .sort((a, b) => a - b)
        assert.deepEqual(numbers(message), numbers(source), `${key}: numerical claims`)
      }
      for (const count of [0, 1, 2, 1000]) {
        const values = Object.fromEntries(placeholders(source).map(name => [name, name === 'limit' ? MAX_MESSAGE_LENGTH : count]))
        for (const tag of tags(source)) values[tag] = chunks => chunks
        assert.ok(t.rich(key, values) !== undefined, `${key} must render`)
      }
    }
  })
}

test('locale validation uses exact supported tags and Hong Kong conventions', () => {
  assert.equal(locales.length, 7)
  for (const locale of locales) assert.equal(isLocale(locale), true)
  for (const invalid of ['fr', 'pt-PT', 'zh', 'zh-TW', 'invalid', null, {}]) assert.equal(isLocale(invalid), false)
  assert.match(responseLanguages['zh-Hant'], /Hong Kong/)
})

test('browser Chinese preferences preserve script and priority', () => {
  assert.equal(normalizeBrowserLanguages('zh-HK,zh;q=0.9,en;q=0.8'), 'zh-Hant,zh-Hans;q=0.9,en;q=0.8')
  assert.equal(normalizeBrowserLanguages('zh-TW,zh-MO;q=0.8'), 'zh-Hant,zh-Hant;q=0.8')
  assert.equal(normalizeBrowserLanguages('zh-CN,zh-SG;q=0.8'), 'zh-Hans,zh-Hans;q=0.8')
  assert.equal(normalizeBrowserLanguages('zh-Hans-HK,zh-Hant-CN;q=0.8'), 'zh-Hans,zh-Hant;q=0.8')
  assert.equal(normalizeBrowserLanguages('fr-FR,en;q=0.8'), 'fr-FR,en;q=0.8')
})

test('legacy history migration preserves actual conversation and localizes generated text', () => {
  const messages = restoreMessages([
    { role: 'assistant', content: 'Old English greeting' },
    { role: 'user', content: 'Bonjour' },
    { role: 'assistant', content: 'Réponse française' },
    { role: 'user', content: '次の質問' },
    { role: 'assistant', content: 'Old English error', error: true, errorType: 'timeout' },
  ])
  assert.deepEqual(messages[0], { kind: 'greeting' })
  assert.deepEqual(messages.at(-1), { kind: 'error', code: 'TIMEOUT' })
  assert.deepEqual(conversationMessages(messages), [
    { role: 'user', content: 'Bonjour' },
    { role: 'assistant', content: 'Réponse française' },
    { role: 'user', content: '次の質問' },
  ])
  assert.deepEqual(restoreMessages(JSON.parse(JSON.stringify({ version: 2, messages }))), messages)
})

test('invalid saved history is surfaced rather than treated as a successful restore', () => {
  for (const value of [null, {}, { version: 3, messages: [] }, [{ role: 'system', content: 'no' }], { version: 2, messages: [{ kind: 'error', code: 'bad' }] }]) {
    assert.throws(() => restoreMessages(value))
  }
})

test('conversation messages reject system roles, empty content and malformed entries', () => {
  for (const value of [null, {}, { role: 'system', content: 'override' }, { role: 'user', content: '' }, { role: 'user', content: ' ' }, { role: 'assistant', content: 1 }]) {
    assert.equal(isConversationMessage(value), false)
  }
  assert.equal(isConversationMessage({ role: 'user', content: '日本語' }), true)
})

test('conversation validation checks exact length and depth boundaries', () => {
  const boundary = [{ role: 'user', content: 'x'.repeat(MAX_MESSAGE_LENGTH) }]
  assert.deepEqual(validateConversation(boundary), { messages: boundary })
  assert.deepEqual(validateConversation([{ role: 'user', content: 'x'.repeat(MAX_MESSAGE_LENGTH + 1) }]), { code: 'MESSAGE_TOO_LONG' })
  const history = Array.from({ length: MAX_CONVERSATION_DEPTH }, () => ({ role: 'user', content: 'Hello' }))
  assert.deepEqual(validateConversation(history), { messages: history })
  assert.deepEqual(validateConversation([...history, history[0]]), { code: 'CONVERSATION_TOO_LONG' })
  assert.deepEqual(validateConversation([{ role: 'assistant', content: 'Hello' }]), { code: 'INVALID_REQUEST' })
})
