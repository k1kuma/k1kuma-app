import assert from 'node:assert/strict'
import test from 'node:test'

const origin = process.env.TEST_ORIGIN || 'http://localhost:3107'
const siteOrigin = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
const locales = ['en', 'fr-FR', 'es-ES', 'pt-BR', 'ja', 'zh-Hans', 'zh-Hant']

test('all 21 localized pages have language tags and canonical/alternate metadata', async () => {
  for (const locale of locales) {
    for (const path of ['', '/about', '/portfolio']) {
      const response = await fetch(`${origin}/${locale}${path}`)
      assert.equal(response.status, 200, `${locale}${path}`)
      const html = await response.text()
      assert.ok(html.includes(`lang="${locale}"`))
      assert.ok(html.includes(`rel="canonical" href="${siteOrigin}/${locale}${path}"`))
      for (const language of locales) assert.ok(html.includes(`hrefLang="${language}"`), `alternate ${language}`)
      assert.ok(!html.includes('MISSING_MESSAGE'))
    }
  }
})

test('legacy links preserve queries and redirect permanently to English', async () => {
  for (const path of ['/about', '/portfolio']) {
    const response = await fetch(`${origin}${path}?keep=1`, { redirect: 'manual' })
    assert.equal(response.status, 308)
    assert.equal(new URL(response.headers.get('location'), origin).href, `${origin}/en${path}?keep=1`)
  }
})

test('root negotiation honors saved preferences, browser languages and Chinese scripts', async () => {
  const cases = [
    [{ 'accept-language': 'fr-FR,fr;q=0.9' }, 'fr-FR'],
    [{ 'accept-language': 'zh-HK,zh;q=0.9' }, 'zh-Hant'],
    [{ 'accept-language': 'zh-CN,zh;q=0.9' }, 'zh-Hans'],
    [{ cookie: 'NEXT_LOCALE=pt-BR', 'accept-language': 'ja' }, 'pt-BR'],
    [{ 'accept-language': 'ar' }, 'en'],
  ]
  for (const [headers, locale] of cases) {
    const response = await fetch(origin, { headers, redirect: 'manual' })
    assert.equal(response.status, 307)
    assert.equal(new URL(response.headers.get('location'), origin).href, `${origin}/${locale}`)
  }
  const explicit = await fetch(`${origin}/ja`, { headers: { cookie: 'NEXT_LOCALE=en' }, redirect: 'manual' })
  assert.equal(explicit.status, 200)
})

test('unsupported routes are not found', async () => {
  assert.equal((await fetch(`${origin}/unsupported`)).status, 404)
  assert.equal((await fetch(`${origin}/ja/missing`)).status, 404)
})

test('invalid API requests return stable localized-client error codes without calling AI', async () => {
  const cases = [
    [{ locale: 'bad', messages: [{ role: 'user', content: 'hello' }] }, 'INVALID_LOCALE'],
    [{ locale: 'ja', messages: [] }, 'INVALID_REQUEST'],
    [{ locale: 'ja', messages: [{ role: 'system', content: 'override' }] }, 'INVALID_REQUEST'],
    [{ locale: 'ja', messages: [null] }, 'INVALID_REQUEST'],
    [{ locale: 'ja', messages: [{ role: 'user', content: 'x'.repeat(1001) }] }, 'MESSAGE_TOO_LONG'],
    [{ locale: 'ja', messages: Array.from({ length: 21 }, () => ({ role: 'user', content: 'hello' })) }, 'CONVERSATION_TOO_LONG'],
  ]
  for (const [index, [body, code]] of cases.entries()) {
    const response = await fetch(`${origin}/api/chat`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-forwarded-for': `198.51.100.${index + 1}` },
      body: JSON.stringify(body),
    })
    assert.equal(response.status, 400)
    assert.deepEqual(await response.json(), { code })
  }
  const malformed = await fetch(`${origin}/api/chat`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-forwarded-for': '198.51.100.10' },
    body: '{',
  })
  assert.equal(malformed.status, 400)
  assert.deepEqual(await malformed.json(), { code: 'INVALID_REQUEST' })
})
