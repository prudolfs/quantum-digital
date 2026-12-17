# Owner admin workflow

The owner workspace at `/admin` has an inquiry board and an archive. Public work, services and site copy are maintained in the repository. Public registration is disabled. Owner setup uses a setup key, and password recovery uses Resend.

## Create the owner once

The connected deployment is [peaceful-koala-818](https://dashboard.convex.dev/d/peaceful-koala-818), which currently also backs the public Worker. Its configured owner email is `rudolfs.pukitis@proton.me` and auth website origin is `https://quantum-digital.pukitis-rudolfs.workers.dev`. Open `/admin` on that public origin. Local admin development needs a separate backend with a matching local `SITE_URL`.

Get `ADMIN_SETUP_KEY` from this deployment’s Convex environment settings, or the private ignored `.env.convex.cloud.local` file. Enter the owner email, key, and your chosen password twice. The key is a separately generated random secret, not your password or the Better Auth secret. No real owner password has been chosen by the implementation or tests.

After creation, a permanent database marker and an existing-user check close bootstrap. Remove `ADMIN_SETUP_KEY` in Convex after completing setup; email/password sign-in continues working. Changing the key or owner email does not reopen setup or migrate the account. Sign-in rate limiting uses the Cloudflare client-IP header and persistent Better Auth storage.

Production uses its own environment variables and first-time setup. Set `SITE_URL` to `https://quantum-digital.pukitis-rudolfs.workers.dev` there, with fresh setup/auth/bridge secrets. Cloudflare publishing and production deployment remain separate release steps.

## Reset the owner password

Configure these **server-only Convex environment variables** on the deployment used by the site:

- `RESEND_API_KEY`: a Resend API key with permission to send email.
- `ADMIN_EMAIL_FROM`: a sender address on a Resend-verified domain, such as `Quantum Digital <admin@your-verified-domain>`.
- `ADMIN_OWNER_EMAIL`: must match the email on the existing Better Auth user. The admin login remains `rudolfs.pukitis@proton.me`; changing this environment variable alone does not change an existing account.
- `ADMIN_PASSWORD_RESET_EMAIL`: optional fixed recovery recipient, otherwise the owner email is used. The approved temporary recipient is `pukitis.rudolfs@gmail.com`, matching the owner's Resend account. This does not change the admin login. Only server configuration can set this address; request parameters cannot choose the recipient.
- `SITE_URL`: the working website origin, with no trailing slash. This is used for auth URLs and trusted callbacks. If an old custom domain is down, use the working Workers origin consistently in the backend and frontend build settings.

The recipient can use Proton Mail; it does not need to be on the sender domain. A Proton address cannot be used as a Resend sender without controlling that domain. For initial testing, Resend's `onboarding@resend.dev` sender can send to the email registered on your Resend account. A down website does not necessarily mean its DNS or email domain is unavailable; verify domain ownership and DNS separately before choosing the sender.

Choose **Forgot password?**, enter the account email, and select **Send reset link**. The response is generic for known and unknown emails. The link opens `/admin` with a single-use token that expires after 30 minutes. Enter matching 12–128-character passwords. A successful reset revokes existing sessions, clears the token from the URL, and returns to sign-in. Invalid/expired links offer a new request. Reset requests allow three attempts per five minutes per client IP; reset submissions allow five.

Without email configuration, requests are disabled and the UI reports that email could not be sent. Better Auth returns a generic success even if a configured provider subsequently fails; inspect Convex auth logs and the Resend delivery dashboard when an email is missing. Tokens and provider response bodies are not logged by the email callback. No real email is sent by automated tests. Configure and deploy both backend and frontend before live delivery verification.

References: [Better Auth password recovery](https://better-auth.com/docs/authentication/email-password), [Resend send-email API](https://resend.com/docs/api-reference/emails/send-email).

The November 5, 2026 recovery rollout uses `Quantum Digital <onboarding@resend.dev>` as the temporary sender and `pukitis.rudolfs@gmail.com` as the fixed recovery recipient, matching the Resend account while `send.quantumdigital.dev` has failed verification. The Proton owner login and existing `BETTER_AUTH_SECRET` are unchanged. Backend functions and the branded frontend are deployed to the existing Convex deployment and public Worker. A live reset request through the public admin UI returned success, and Resend confirmed delivery to Gmail; the owner chooses the new password. The API key is stored only in Convex and ignored local configuration, never frontend bindings or committed files. The full quality check passes 131 tests, and the access screens passed six desktop/mobile browser checks. The release build and Cloudflare deployment dry-run pass.

## Review inquiries

The board groups inquiries into New, Contacted and Closed. Drag a card within or between columns to preview its insertion point and save its order. You can also change status in the inquiry detail. Moves update immediately and revert if saving fails. Use the down-arrow button to append older inquiries. Date filters use Riga time. Archiving takes a card off the active board. Open **View archive** to find archived inquiries in a paginated table and restore them to their original status. Choose 10, 20 or 50 rows per page.

Inquiry details retain the submitted brief, saved conversation and existing AI summary. The right-hand panel holds private notes and AI responses. The composer sits above the latest messages. Scroll down to load older messages in batches of 25, or use **Load older messages**. Post with the play button or Enter. Shift+Enter inserts a line break. Toggle AI assistance with the sparkle button or Ctrl+Shift+Enter (Cmd+Shift+Enter on Mac). Use Ctrl+Enter (Cmd+Enter on Mac) for a one-off AI request. The assistant uses the brief, saved conversation, recent internal messages and published professional background. Deleting an inquiry also removes its saved drafts, conversation and internal messages.

## Workshop inquiries

The Convex Workshop import uses `CAL_WORKSHOP_EVENT_TYPE_ID` and `CAL_WORKSHOP_API_KEY` to check the dedicated Cal.com event every five minutes. It imports the attendee and required booking brief as a New inquiry with a Workshop tag. Repeated syncs preserve the inquiry status and messages. The brief appears after the buyer submits a time request in Cal.com. Use the existing payment review before approving the booking in Cal.com.

Deploy the Convex functions before the matching Worker. The four former CMS tables were empty in both connected deployments before their schema definitions were removed. The public site reads the repository’s approved content.

## Chat refinement

Conversation transcripts are stored privately in Convex `chatThreads` and `chatMessages`; the inbox continues to list confirmed inquiries, not a recent-chats interface. Conversations restore for the anonymous visitor’s browser and expire after 30 days of inactivity. Restart clears messages while preserving confirmed inquiries. Contact details may come from conversation or a tool-rendered form; either path still requires explicit review and confirmation. Public résumé/portfolio snapshots are currently maintained in source, separately from published website content. Turnstile keys belong in Cloudflare/build configuration, not admin content or Convex auth environment.

Robotics adds a code-managed overview of all four applications. The bootstrap summary now includes Warehouse Demo; imported records keep their saved title, summary, and context until the owner edits/publishes them. Research remains abstract and unlinked. Service/robotics repository actions continue to use approved saved published values.

About’s public introduction, career journey, working practices, and workbench illustration are code-managed, alongside the approved résumé/portfolio snapshots. Its example and exploration links resolve published project titles from the existing loader, so unpublished examples disappear. These changes add no admin fields or record migration; homepage and existing saved case-study copy remain owner-managed.

Restored chat references follow current publication and disclosure rules. Old tool results cannot reactivate an unpublished route or an abstract project’s external link. Existing saved messages remain readable; no transcript or content migration is required.
