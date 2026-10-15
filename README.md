# Personal Brand Site - AI Chat Edition

A modern personal brand website featuring an AI-powered chat interface that answers questions about your professional experience, built with Next.js 16 and a terminal-inspired aesthetic.

## 🚀 Features

- **AI Chat Interface**: Visitors can ask questions about your experience, projects, and skills
- **Terminal Aesthetic**: Clean, developer-focused design with monospace fonts and terminal styling
- **Restricted AI**: LLM is limited to only answering questions about you (no off-topic responses)
- **Modern Stack**: Next.js 16, Tailwind CSS, Framer Motion
- **Seven Languages**: English, French (France), Spanish (Spain), Portuguese (Brazil), Japanese, Simplified Chinese, and Traditional Chinese (Hong Kong conventions)
- **Fully Responsive**: Works perfectly on mobile and desktop

## 🛠️ Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Localization**: next-intl, locale-prefixed routes, ICU message catalogs
- **Language**: TypeScript
- **Styling**: Tailwind CSS with custom terminal theme
- **Animation**: Framer Motion
- **AI**: Together AI (via its OpenAI-compatible API)
- **Font**: JetBrains Mono (Google Fonts)
- **Deployment**: Vercel (recommended)

## 📋 Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Environment Variables

Create a `.env.local` file in the root directory:

```bash
cp .env.local.example .env.local
```

Then add your Together AI API key:

```
TOGETHER_API_KEY=your_together_api_key_here
```

Get your API key from: [Together AI API Keys](https://api.together.ai/settings/api-keys)

### 3. Customize Your Content

#### Update Knowledge Base
Edit `content/profile.json` to include your approved public information. The chat knowledge base is generated from this file:
- Work experience
- Technical skills
- Projects
- Contact information
- Personal story

#### Update About Page
Edit the `about` messages in `messages/en.json` to match your narrative and experience, then update all six translated catalogs. The timeline's company names and dates come from `content/profile.json`.

#### Update Portfolio
Edit `content/projects.ts` for project IDs, links, technologies, and status codes, and the `portfolio.projects` messages in each catalog for translated copy.

#### Update Social Links
Update GitHub/LinkedIn URLs in:
- `/components/TopBar.tsx`
- `content/profile.json` (About page contact links)

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see your site.

### 5. Deploy

The easiest way to deploy is with [Vercel](https://vercel.com):

```bash
npm install -g vercel
vercel
```

Don't forget to add your `TOGETHER_API_KEY` environment variable in the Vercel dashboard.

Set `NEXT_PUBLIC_SITE_URL` to your public production origin (for example, `https://your-domain.example`) for canonical and alternate-language URLs. If omitted, the Vercel production domain is used when available; local development falls back to `http://localhost:3000`.

## Localization

| Locale | Audience |
|---|---|
| `en` | English |
| `fr-FR` | French (France) |
| `es-ES` | Spanish (Spain) |
| `pt-BR` | Portuguese (Brazil) |
| `ja` | Japanese |
| `zh-Hans` | Simplified Chinese |
| `zh-Hant` | Traditional Chinese, Hong Kong vocabulary and conventions |

Pages use URLs such as `/fr-FR/about` and `/zh-Hant/portfolio`. The root URL selects a language from the saved `NEXT_LOCALE` preference, then browser preferences, then English. Explicit locale URLs take precedence. Existing `/about` and `/portfolio` URLs permanently redirect to English. The language picker preserves the page, query parameters, and fragment.

Translate complete messages in `messages/*.json`, preserving keys, ICU placeholders, rich-text tags, names, technologies, links, and factual claims. English is the source catalog. These translations are machine-authored drafts and should receive native-speaker review before a public launch, especially the regional terminology.

All seven locales are left-to-right. Japanese and Chinese use system CJK font fallbacks, avoiding large font downloads. Check font availability and line wrapping on your target devices.

The chat greeting, controls, suggestions, accessibility labels, and errors follow the interface language. Chat requests include a validated `locale`; the model is instructed to reply in that language and regional/script variant unless the visitor explicitly requests another. The model uses one canonical profile, not seven factual copies.

Actual conversation turns remain in their original languages when switching languages. The shared `chat-messages` localStorage record has a versioned format; legacy greetings and errors migrate to locale-independent markers. Greetings and application errors are excluded from model history.

The API returns `{message}` on success and `{code}` on failure. Clients should translate stable error codes rather than display English server prose.

### Validation

```bash
npm run test:i18n
npm run type-check
npm run build
```

Catalog checks also run automatically before builds. They cover key completeness, ICU rendering, placeholders, rich-text tags, numerical claims, locale validation, and saved-history migration. The tests use the existing TypeScript compiler and Node's test runner, including on Node 20.

For runtime checks, start the production build with `npm run start -- --port 3107` in another terminal, then run `npm run test:runtime`. Override `TEST_ORIGIN` for another port, and set `NEXT_PUBLIC_SITE_URL` to the origin used at build time if it is not the local default. These checks exercise every locale/page, metadata, redirects, language negotiation, and API validation without making paid AI requests.

Before publishing, also review all three pages in each language on mobile and desktop, and evaluate real model answers for factual accuracy, regional wording, Chinese script, unknown-information responses, and off-topic redirects. Catalog tests cannot certify translation quality or live model behavior.

## 💰 Cost Estimates

Using GPT-4o-mini, typical costs are extremely low:
- **Per conversation**: $0.01 - $0.10
- **100 conversations/month**: ~$5-10
- **1000 conversations/month**: ~$50-100

The AI is configured to keep responses concise (max 500 tokens) to minimize costs.

## 🎨 Customization

### Change Colors
Edit the terminal color scheme in `tailwind.config.js`:

```js
colors: {
  terminal: {
    bg: '#0a0e14',      // Background
    text: '#b3b1ad',    // Text
    green: '#00ff41',   // Primary accent
    cyan: '#00e5ff',    // Secondary accent
    // ... more colors
  },
}
```

### Change Font
Replace JetBrains Mono in `app/[locale]/layout.tsx` and adjust the locale-specific fallbacks in `app/globals.css`:

```js
import { Fira_Code } from 'next/font/google'
const firaCode = Fira_Code({ subsets: ['latin'] })
```

### Add Blog Section
Create `app/[locale]/blog/page.tsx` and add the route to TopBar navigation and the translation catalogs.

## 🔒 AI Safety Features

The chat API includes multiple safeguards:
- Strict system prompt that refuses off-topic questions
- Only references your knowledge base content
- Graceful error handling
- Rate limiting ready (add if needed)

## 📁 Project Structure

```
├── app/
│   ├── [locale]/
│   │   ├── layout.tsx      # Localized root layout with TopBar
│   │   ├── page.tsx        # Home page with chat
│   │   ├── about/page.tsx
│   │   └── portfolio/page.tsx
│   ├── globals.css         # Global styles
│   └── api/
│       └── chat/
│           ├── route.ts    # Chat API endpoint
│           └── profile-knowledge.ts
├── content/               # Canonical profile and project facts
├── i18n/                  # Locale config, navigation, metadata
├── messages/              # Seven translation catalogs
├── proxy.ts               # Locale negotiation and legacy redirects
├── tests/i18n.test.mjs     # Catalog and persistence checks
├── components/
│   ├── TopBar.tsx          # Navigation bar
│   ├── LanguageSwitcher.tsx
│   └── ChatInterface.tsx   # Main chat UI
└── public/                 # Static assets
```

## 🚧 TODO

- [ ] Review public knowledge base ([content/profile.json](content/profile.json))
- [ ] Review translated content ([messages/](messages/))
- [ ] Review portfolio project facts ([content/projects.ts](content/projects.ts))
- [ ] Add your actual social media links
- [ ] Get Together AI API key
- [ ] Deploy to production
- [ ] (Optional) Add analytics
- [ ] (Optional) Add blog section

## 📝 License

MIT License - feel free to use this as a template for your own site!

---

Built with ❤️ using Next.js and AI
