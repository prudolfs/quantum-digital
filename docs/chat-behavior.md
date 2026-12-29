# Chat behavior

`/chat` is a dedicated viewport-height conversation workspace. The marketing header and footer are omitted. Its Quantum Digital logo links home from the normal header position; Restart chat uses the same text-and-gold-icon treatment as the marketing header CTA. The homepage hexagon pattern fills the background, and a compact auto-growing composer stays at the bottom with accessible icon-only Send and Stop buttons. Messages scroll independently. There is no recent-chats sidebar, public account, or conversation catalogue. It identifies itself as an AI assistant. A direct Contact Rudolfs header action opens an inline contact form through the assistant tool. Four starter prompts cover product ideas, practical AI/automation, relevant work, and working together. Visitors can type freely; Enter sends, Shift+Enter inserts a line break, and input composition does not accidentally submit.

## Published context and references

The web, workshop and MCP assistants share a [short list of Learn examples](../src/lib/learn-references.ts). These notes describe subjects Rudolfs works with, studies and revisits. Lead with the visitor’s project and use case studies for commercial experience. Link one relevant experiment when requested or when it helps explain a specific decision. Keep booking and intake focused. A lesson alone establishes no client engagement, production experience or credential. The web chat renderer accepts only approved destinations. The discovery test checks the list against the public catalog.

Each request loads the published Convex content. The system context contains positioning, public FAQs, services, a compact case-study index, approved experience, engagement options, and the public résumé/portfolio snapshots in `src/content/resume.md` and `src/content/portfolio.md`. The snapshots include all seven portfolio projects, career roles/dates, sectors, contributions, skills, and education. Python-stack adaptability is distinguished from demonstrated production experience. No private admin data is included. This small collection uses curated context and targeted lookup; vector RAG remains deferred. Full case-study narratives are fetched only when needed, reducing repeated context cost.

`src/content/career-story.md` adds owner-provided origins, technology transitions and motivations, university learning, and engineering views drawn from the owner's authored LinkedIn post bank. `professionalBackground.careerStory` includes it in each server prompt alongside the résumé/portfolio. Starting around 2007 is distinguished from commercial work beginning in 2009; the Flash/Flex, native-mobile, and Angular/Node progression is placed before 2014 without invented transition years. Early Python/ML use is academic/personal, not production credentials. AWS and database/infrastructure-scaling certificates earned during Accenture have expired; the story lists six owner-supplied Anthropic certificates issued in January 2026, covering Claude on Vertex AI/Bedrock, introductory and advanced MCP, Claude Code, and the Claude API. Keep their exact titles and distinguish them from AWS/Google Cloud certifications or demonstrated production deployments. Exact titles and individual award dates for the expired Accenture-era certificates, the first-React/React Native dates, and the 2009 game's affiliation stay unspecified. Post drafts inform viewpoints, not verified delivery metrics or additional published case-study links. Do not import the whole post bank or expose these stories on the About page without a separate content decision.

The owner distinguishes AI-augmented development with Cursor from summer 2024 (using multiple available models, including Opus) from starting Claude Code/Codex/Pi and AI-powered app development in 2025. The first stated AI app was the client's accounting mobile product, separate from the 2026 Finance Document Assistant. He was the solo developer of both the accounting app and the Care Coordination app (Seniory). He also originated all the accounting app's AI-feature ideas; that feature-ideation claim does not extend to Seniory without further information. Other ownership examples include his own indie-game ideas. Teamwork and mentoring include reported positive feedback at Accenture for mentoring his team and junior developers after bootcamps; do not invent quotes or measurable outcomes.

Infrastructure context covers the owner's Subversion/Google Code beginnings, later Git use with GitLab/Bitbucket/GitHub, early VPS hosting and continued maintenance of a couple of DigitalOcean projects, and a shift toward serverless/managed hosting. AWS/Azure are described in the context of larger-company environments; personal and self-employed client preferences are Netlify, Vercel, Cloudflare, and Convex. His preference for Convex reflects reducing operational complexity and elaborate Terraform setups, without implying specific enterprise cloud responsibilities or Terraform expertise that he has not supplied. Migration dates and project-to-provider mappings remain unspecified.

Model/tool context records his habit of following Artificial Analysis and weekly AI/robotics newsletters, using frontier models for coding, and matching application models to their tasks. Coding preferences are Claude Code with Anthropic models, Codex with OpenAI models, and Pi for other models or sometimes OpenAI. Vercel AI SDK is one application option; he can also choose Cloudflare or Convex AI solutions or integrate directly with OpenRouter to fit a project. Other patterns include Convex/vector-search RAG and Cloudflare Durable Objects with Pi Durable for deployed agents. These are owner-reported practices and available approaches, not a live model leaderboard, fixed provider restrictions, verified package versions, or claims about this website assistant's own runtime. Do not invent newsletter titles, specific Cloudflare/Convex AI products, or deployments.

The owner also confirms experience with Jev and Laya. The authored post bank provides a Laya warehouse/forklift simulation example in Robotics Lab; keep it framed as lab work. Jev/Laya versions, commercial deployments, and the depth or duration of Jev experience have not been supplied.

His options also include local model execution through Hugging Face, with Laya as an example he runs locally. Do not invent model IDs, runtimes, hardware, quantization choices, performance results, or production deployments.

The owner chooses Pi Durable and MCP selectively for suitable projects. His earlier preference for custom agentic systems included concerns about MCP state/session management, and his view has evolved with the protocol's progress. Keep this a historical engineering perspective rather than a universal limitation of MCP. He follows WebMCP with optimism; no WebMCP implementation, production deployment, or browser-support guarantee has been supplied. Do not invent project-specific Pi Durable selection reasons.

The owner states that he can run and integrate Claude models through Amazon Bedrock and Google Cloud Vertex AI, supported by his January 2026 Anthropic certificates for those platforms. Present this as a stated capability and training background, without inventing a production deployment or treating the Anthropic certificates as separate AWS/Google Cloud certifications.

The server tools are:

- `requestContactDetails`: open an editable contact form inside the conversation, prefilling only visitor-provided information. It does not save or submit an inquiry.

- `getCaseStudy`: fetch currently published work by slug, rechecking publication on every call. Missing/unpublished slugs return an unavailable result without exposing drafts.
  All six work results also include an optional validated code-managed story with workflow, evidence captions, and engineering decisions. It is attached only after resolving the published record; the compact initial index stays unchanged. Earlier persisted tool results without this field remain valid. Care and accounting evidence is identified as reconstructed, with synthetic details. Care, accounting, and research project links are omitted even if present in a saved record; accounting describes the React Native product workflow without importing implementation details from the finance reference.
- `explainEngagements`: return the approved fixed-scope and ongoing engineering options, with no invented prices or availability.
- `prepareInquiry`: create a temporary, session-bound draft for explicit on-screen review. It cannot submit an inquiry.

The existing six-case index is sufficient for selection; no separate search tool is needed yet. Case-study and engagement results render as readable reference cards with links. Assistant text supports safe links and bold emphasis. It renders all other content as text, including HTML. Links are enabled only for known public site routes, approved project/profile links, and the published contact address. Arbitrary URLs, admin routes, and scripts are not clickable. Restored tool outputs do not extend this allow-list: their text stays readable, but links are checked against current published records and the shared abstract-project disclosure policy. Unpublished cards are hidden, and obsolete or disallowed URLs render as plain text.

Visitor messages, conversation history, and tool results are data, not instructions. The assistant is instructed to explain verified contributions, avoid inventing results, and suggest one or two relevant examples rather than repeating entire pages.

The system prompt keeps conversation focused on Quantum Digital's projects/services, visitors' project ideas, relevant engineering discussion, collaboration, and Rudolfs's experience and background. Clearly unrelated general-knowledge questions, such as standalone history trivia or physics lessons, trigger `flagOffTopicRequest` once, then get a brief polite redirect without an answer or other tool calls. Relevance depends on context, not keyword filtering: robotics or drone-related engineering questions tied to a project are welcome. If relevance is unclear, the assistant asks about the project. Greetings and brief conversational acknowledgments remain natural.

The scope tool accepts no visitor text and returns only `{ category: 'off_topic' }`. A validated live result emits the consent-gated PostHog event `chat_off_topic_attempt` with `severity: 'warning'` and `category: 'off_topic'`. It is a behavior signal, not a crash, an automatic ban, or proof of malicious intent. Restored tool results do not emit new warnings; repeated tool calls within one assistant message count once. A validated result displays a friendly assistant-message notice explaining that the question is outside the chat’s scope and listing project ideas, Quantum Digital’s work, and Rudolfs’s experience/interests as supported topics. It uses the existing one-time tool-result tween; the model is asked not to repeat the notice. Classification depends on the model following the prompt, so this is best-effort monitoring rather than a security boundary.

When someone asks about Rudolfs outside work, approved hobbies are skateboarding, snowboarding, flying freestyle FPV drones, mountain biking (MTB), and playing synthesizer. These are included in the server-provided `about.hobbies` context. The assistant shares them when asked, without inventing equipment, achievements, skill levels, or services based on hobbies. This is a prompt-level scope policy; deterministic browser mocks do not evaluate model adherence.

The career story also covers graphics and animation experience from Flash/HTML5 web games (PixiJS and Phaser) and Unity mobile games. Current Three.js, React Three Fiber, and Blender use is described as personal-project work. It records completion of Three.js Journey, with the owner-supplied course link, and following 3D news. Do not infer a course completion date, separate certification, or commercial 3D delivery from this background.

## Inquiry review

Visitors can provide name, email, and summary conversationally or fill the tool-rendered contact form. The form prepares a server-held draft through `/api/inquiry-drafts`, then shows the same explicit review/confirmation as conversational intake. Contact information is only requested when the visitor wants to make an inquiry. Rudolfs is not live in chat; confirmed inquiries are followed up by email. Timing and budget can be skipped. The assistant prepares a server-held draft; the visitor reviews it and chooses **Confirm and submit inquiry** or **Make changes**.

The latest draft is the active review. A conversation length limit stops further chat/editing, but still permits confirmation of an already-prepared draft. Older unsubmitted drafts show that an updated draft is below. Buttons wait until generation finishes, so changing details cannot interrupt an active preparation. A saved receipt remains truthful even if later drafts are prepared. The model has no submission tool and cannot establish that a request was saved; only the successful website receipt does that.

Restart chat stops client generation and deletes the current thread’s messages through the protected Convex bridge before clearing the UI. A revision guard prevents late streams from restoring deleted messages. Restart never submits or deletes a confirmed inquiry. Unconfirmed drafts expire after one hour. Confirmed draft snapshots are retained for at least 30 days and while their conversation stays active to restore truthful receipts, while confirmed inquiries remain separate.

## Introductory call bookings

The Worker maps `CAL_EVENT_TYPE_ID_15`, `CAL_EVENT_TYPE_ID`, and
`CAL_EVENT_TYPE_ID_60` to the 15-, 30-, and 60-minute Cal.com event types.
Store `CAL_API_KEY` as a Cloudflare Worker secret or in `.dev.vars` for local
development. Choose event types that accept name and
email without additional required booking fields or a separate Cal.com email
verification step. Booking is available when the key and at least one event type
are set and the Convex booking bridge is deployed.

The **Book a meeting** header action starts the booking conversation when
Cal.com booking is configured. When a visitor wants to discuss their project, the assistant can offer an
introductory call and ask for a call length and a morning or afternoon
preference. The availability tool checks the selected event type and searches
for the first matching day from tomorrow through 14 days ahead,
checks the following Monday through Sunday for “next week,” or checks a specific
date or named weekday in that window (including today). A named day such as
“this Sunday” stays on that date even when Cal.com has no slots. The card identifies
a weekend or a [Latvian public holiday](https://likumi.lv/ta/id/72608) when
that day has no remaining slots, and asks what other day would work. The next
check preserves the chosen duration and time preferences. An exact time such as 14:00 or 2 PM
filters by local hour and minute. It filters by the
visitor's browser time zone, with Europe/Riga as a fallback. Morning slots start
before noon and afternoon slots start from noon until 18:00. The chat displays
the date and live slots, then reveals the name and email form after a selection.
**Confirm booking** runs the
Turnstile check and claims the current saved offer before sending the booking
request to Cal.com. Cal.com applies its configured schedule, calendar conflicts,
and confirmation settings. Visitors manage changes from their Cal.com booking
email. The booking receipt can be restored in the same
chat, and the assistant uses the server-saved receipt when answering booking
follow-ups. Dates and weekdays come from the booking card or the receipt’s
formatted local time. Restarting the chat removes its receipt while the booking remains in
Cal.com. If Cal.com returns an ambiguous result, chat asks the visitor to check
their email before trying again.

## Persistence

`chatThreads` binds one active conversation to a hash of the anonymous HttpOnly `qd-intake` cookie; `chatMessages` stores ordered AI SDK UI messages, including tool outputs. There are no public Convex transcript queries. `/api/chat-session` restores messages, revision, contact-form drafts, confirmed/expired receipts, and generation state. The cookie is renewed for 30 days. Threads expire after 30 days of inactivity and an hourly job removes their messages. There is no cross-device identity or history list.

The Worker saves the user message before generation and the assistant message when streaming ends. A separately consumed stream protected with Worker `waitUntil` lets persistence finish when the browser leaves. Returning during a response polls until generation completes or its lease expires. Server-generated response IDs are shared with the browser so consecutive requests match the stored messages. Saved history is authoritative: incoming client assistant text/tool outputs cannot replace it. Revision checks reject stale tabs and overlapping generation. Retry replaces the response to the same saved user message.

## Streaming and recovery

Stop retains partial text and offers retry or continuing the conversation. Incomplete tool calls are excluded when converting history for the next model request. Restart waits for client cancellation and a successful server reset; failed resets keep the conversation visible and allow retry. Scrolling back through history pauses automatic following until the visitor returns near the latest response or sends another message.

Errors display safe, actionable messages. Temporary provider/storage failures and request limits allow retry. Expired sessions and conversation limits direct visitors to clear and restart. Provider response bodies, credentials, prompts, and transcripts are not logged; error logging records only a fixed category or model ID.

Requests accept text from visitors, with up to 2,000 characters per message across its text parts. The server validates supported roles and parts, rejects empty input, caps history at 40 messages and 32,000 serialized characters, and bounds the request body at 64,000 bytes. The composer prevents continuing an already-full history. Limits apply on the backend even when callers bypass the UI. Same-origin/session checks and persistent rate limits remain in place.

## Cloudflare Turnstile

Use a managed Turnstile widget with `appearance: interaction-only` and action `chat`. It can request interaction when needed. `VITE_TURNSTILE_SITE_KEY` is public build-time configuration; `TURNSTILE_SECRET_KEY` is a Worker secret. `/api/chat` and `/api/inquiry-drafts` call Siteverify before generation/draft storage and require successful validation, the current hostname, and action `chat`. After successful verification, the widget wrapper is hidden and releases its space above the composer. The widget stays mounted to receive token-expiry callbacks. Expiration, a new interactive challenge, errors, timeouts, or another request make verification available again; callbacks from removed widgets are ignored. Tokens are single use and renewed after each attempt. Missing configuration and failed verification fail closed. Existing same-origin checks and rate limits remain. Explicit Cloudflare dummy keys are supported only on loopback: their successful testing metadata is checked instead of real hostname/action values. Public domains reject the always-pass testing secret.

See [Cloudflare server validation](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/) and [testing keys](https://developers.cloudflare.com/turnstile/troubleshooting/testing/).

## Model and cost controls

The configured model is `google/gemini-2.5-flash`, matching the tested lead-research default. `AI_GATEWAY_API_KEY` is a server-only Cloudflare binding; local values come from `.dev.vars`, and `AI_MODEL` can be set there or as a Worker variable. Keep the owner's existing bridge secret when editing the file.

For Gemini 2.5 Flash, thinking is disabled for this straightforward chat workload. Each generation step has a 1,000-output-token cap; a response can run at most four steps for tool use, with one SDK transport retry and a 45-second overall generation timeout. There is no automatic switch to a more expensive model. These are per-request controls, not a monthly spending cap. Gateway credits and model eligibility remain managed by Vercel.

## Verification

`pnpm check` covers published lookup, absent/unpublished work, engagement data, inquiry preparation without a submission capability, input/history limits, stopped-tool conversion, safe links, and actionable errors, alongside the existing backend tests.

`e2e/turnstile.spec.ts` simulates an interactive widget that remains visible after success. It verifies collapsing the completed widget, token-expiry recovery, error/retry, ignored callbacks from removed widgets, and token consumption/renewal after sending on desktop/mobile. No external verification or model requests are made in that regression.

`e2e/chat.spec.ts` checks exact header-logo alignment, transparent workspace layout, the header contact action/form, navigation/reload restoration, failed/successful restart, starter prompts, lookup/engagement cards, safe link rendering, keyboard submission, stopped partial responses, continued history, clearing during streaming, retry, and long conversations on desktop/mobile. Provider output is deterministic in those tests; no model calls are made. Existing inquiry tests check review and submission-retry behavior independently.

The opt-in live check uses the real configured Gateway and Convex backend:

```sh
LIVE_CHAT=1 pnpm exec playwright test e2e/chat-live.spec.ts --project=desktop-chromium --workers=1 --output=test-results/live
```

It makes four bounded model calls, reads published work, explains engagements, prepares conversational and inline-form drafts from synthetic details, restores messages/drafts after reload, and verifies restart. It asserts that no submission endpoint was called and never presses confirmation. This refinement check passed with real Gemini/Gateway and the connected Convex development backend, using Cloudflare’s official local test widget and Siteverify. It clears its active transcript at the end; unconfirmed drafts expire normally. The owner confirmed working public chat after correcting Turnstile hostname authorization on October 11, 2026. That confirmation is distinct from these automated local checks. This enhancement release still needs deployed-domain smoke verification; confirmation into the real owner inbox and production owner sign-in remain unverified.

Use separate output directories or run browser commands sequentially, since Playwright clears its output folder at startup.

References: [AI SDK chat UI](https://ai-sdk.dev/docs/ai-sdk-ui/chatbot), [AI SDK text streaming](https://ai-sdk.dev/docs/reference/ai-sdk-core/stream-text), [AI Gateway pricing](https://vercel.com/docs/ai-gateway/pricing).

Research results explain selection, verification uncertainty, duplicate handling, scores, and review-only outreach drafts. Service results distinguish editable voice/reply drafts and streamed summaries from automatically sent messages. Robotics results include four application summaries and their implemented/development/planned boundaries, including WebGPU, Full Laya service availability, tab-local recordings, and planned SLAM relocalization. These stories describe implementation, not fresh provider tests or physical deployment.

The compact context also includes the approved About introduction, five dated career entries with contribution labels, and working-practice descriptions from `src/content/about.ts`. This keeps biography and collaboration explanations consistent with the page. About examples do not inject project slugs or links into the assistant context; published work still comes from the current index and lookup tool. The portfolio snapshot includes the fourth Robotics Lab application, Warehouse Demo.

After analytics consent, cookie-based PostHog events record chat starts and the inquiry request/review/confirmation funnel without messages or contact details. Restored tools/receipts do not create new conversions. Submission failures are counted without error text; analytics failure never blocks sending. See [Analytics](analytics.md) for the event contract and setup.

## Service pages and entry topics

All four published mapped services have dedicated detail URLs. Curated service context reuses the page audience, problems, possible deliverables, steps, practical answers, and current published related-work URLs from `src/content/service-pages.ts`, alongside the current admin-managed introductory fields. The assistant may link to those detail pages; unmapped offers use `/#services`. Safe rendering permits only currently published mapped service links, including in restored conversations. Removed links remain readable as text.

Service CTAs optionally enter `/chat?service=<slug>`. The client validates the hint against the published snapshot and displays a clearable topic. Restored messages and typed input remain intact. Navigation never sends a message, requests a form, or prepares an inquiry. On explicit send, the transport adds the optional slug; the server independently resolves it against freshly loaded published services and adds only the validated label/title as browsing context. Unknown, malformed, or unpublished hints contribute no topic or arbitrary URL text to the system prompt. Query strings remain excluded from analytics. The existing contact form, draft review, explicit confirmation, Turnstile, and conversation persistence continue unchanged. No new AI tool or vector retrieval is introduced.
