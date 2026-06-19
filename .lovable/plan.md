## Feature Expansion Plan

Adding 9 new capabilities to the Instagram brand analysis tool.

### 1. Full Report Download (PDF)
- New "Download Full Report" button on dashboard header
- Generates branded multi-section PDF: Profile, SWOT, Competitors, Content/Keyword Gaps, Bio Recs, Hashtags, Content Buckets, Calendar, Story Ideas, Pinterest Ideas, Growth Strategy, SOW
- Uses existing `jspdf` + `jspdf-autotable`

### 2. Competitor Selection (Auto + Manual)
- In `BrandInput.tsx`: add optional "Competitors" field (comma-separated handles, up to 5)
- If empty → AI auto-picks 3–5 competitors (current behavior)
- If filled → edge function scrapes those handles via Firecrawl and feeds them as authoritative competitors
- Pass `competitors: string[]` through `analyze.ts` → `analyze-brand` function

### 3. Custom Prompt / Instructions Option
- Collapsible "Advanced" section in `BrandInput.tsx` with a textarea: "Additional instructions (tone, niche focus, region, language, etc.)"
- Sent as `customInstructions` to edge function and appended to system prompt
- Useful for region-specific analysis (e.g., "Focus on Indian market, Hindi captions")

### 4. Instagram Bio Recommendations
- New AI output section `bioRecommendations`: 3 optimized bio variants with character count, emojis, CTA, link suggestion, and rationale for each
- New `BioRecommendationCard.tsx` with copy-to-clipboard per variant

### 5. Top Hashtags to Target
- New section `hashtagStrategy` returning tiered hashtags:
  - Mega (1M+ posts) × 5
  - Macro (100K–1M) × 10
  - Micro (10K–100K) × 10
  - Niche/Branded × 5
- Each with estimated reach tier and relevance note
- New `HashtagStrategyCard.tsx` with copy-all + per-tier copy buttons

### 6. Content Buckets
- New section `contentBuckets`: 5–7 themed buckets (e.g., Education, BTS, Social Proof, Trend-jacking, Product, Community, Founder Story)
- Each bucket: name, % allocation, purpose, sample post ideas (3)
- New `ContentBucketsCard.tsx` with progress bars for allocation %

### 7. Pinterest Ideas
- New section `pinterestIdeas`: 10 Pinterest pin concepts tailored to brand (title, description, target keyword, board suggestion, pin type: idea pin / static / video)
- New `PinterestIdeasCard.tsx`

### 8. Story Ideas
- New section `storyIdeas`: 15 Instagram Story ideas across types (poll, quiz, Q&A, countdown, BTS, UGC, product demo, testimonial)
- Each: type, hook, frame-by-frame outline (3–5 frames), CTA, sticker recommendations
- New `StoryIdeasCard.tsx`

### 9. Continue Conversation (Auth + Chat)
- Add Lovable Cloud auth: Email/password + Google sign-in
- New `/auth` page (sign in / sign up tabs)
- After analysis, signed-in users see a "Continue the conversation" chat panel
- Chat uses AI SDK `useChat` against new edge function `chat-with-analysis` that has the full analysis JSON in its system prompt as context
- Tables:
  - `analyses` (id, user_id, brand_name, handle, analysis_json, created_at) — saves each run for signed-in users
  - `chat_messages` (id, analysis_id, user_id, role, content, created_at) — conversation history per analysis
- RLS: users only see their own rows; service_role full access
- Signed-out users: full analysis works but chat panel shows "Sign in to continue the conversation" CTA
- Sidebar/menu: "My Analyses" list to revisit past reports

### Technical Details
- **Edge function `analyze-brand`** expanded JSON schema with new sections; system prompt updated; accepts `competitors` + `customInstructions`
- **New edge function `chat-with-analysis`** — streaming via AI SDK, model `google/gemini-3-flash-preview`, system prompt embeds the saved analysis
- **Auth UI**: shadcn forms; `onAuthStateChange` listener in `App.tsx`; protected save/chat actions; analysis still public to try
- **Conversation shape decision needed**: each saved analysis = one chat thread (recommended). Confirm before building or I'll default to this.
- **Files added**: `src/pages/Auth.tsx`, `src/pages/MyAnalyses.tsx`, `src/components/analysis/{BioRecommendationCard,HashtagStrategyCard,ContentBucketsCard,PinterestIdeasCard,StoryIdeasCard,AnalysisChat}.tsx`, `src/lib/reportPdf.ts`, `supabase/functions/chat-with-analysis/index.ts`
- **Files edited**: `BrandInput.tsx`, `analyze.ts`, `analyze-brand/index.ts`, `AnalysisDashboard.tsx`, `Index.tsx`, `App.tsx`
- **Migration**: `analyses` + `chat_messages` tables with GRANTs and RLS
