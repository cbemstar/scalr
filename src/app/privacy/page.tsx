import type { Metadata } from "next"
import Link from "next/link"
import { LegalPageShell } from "@/components/layout/legal-page-shell"
import { siteConfig } from "@/config/site"

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `How ${siteConfig.name} collects, uses, and protects your information.`,
  alternates: { canonical: `${siteConfig.url}/privacy` },
}

export default function PrivacyPage() {
  const updated = siteConfig.legalLastUpdated

  return (
    <LegalPageShell
      title="Privacy Policy"
      lead={`Last updated ${updated}. ${siteConfig.name} is committed to handling personal information responsibly and in line with New Zealand law.`}
    >
      <p>
        This policy explains what we collect when you use{" "}
        <Link href="/">{siteConfig.url.replace(/^https?:\/\//, "")}</Link>, fill in the contact
        form, the Start here questionnaire or the chat assistant, or contact us. If anything is unclear, email{" "}
        <a href={`mailto:${siteConfig.contact.email}`}>{siteConfig.contact.email}</a>.
      </p>

      <h2>Who we are</h2>
      <p>
        <strong>{siteConfig.name}</strong> is a New Zealand AI and digital marketing consultancy (based in{" "}
        {siteConfig.contact.location.split(",")[0]}). For privacy matters, contact{" "}
        <strong>{siteConfig.contact.email}</strong>.
      </p>

      <h2>What we collect</h2>
      <ul>
        <li>
          <strong>Contact form:</strong> your name, email, optional business name, the topic and
          your message. This is used only to reply to you.
        </li>
        <li>
          <strong>Start here questionnaire:</strong> your answers about your business (type, team
          size, where your time goes, the tools you use, your experience with AI, timing and a
          rough budget), plus your name, email and optional business name, website and phone. This
          is used only to prepare for a call with you and suggest what could help.
        </li>
        <li>
          <strong>Chat assistant:</strong> the messages you type into the &ldquo;Ask about Scalr&rdquo;
          chat, the assistant&apos;s replies, the page you started on, and any contact details you
          choose to share. The assistant is AI: your messages are sent through Vercel&apos;s AI
          Gateway to an AI model provider (such as Google, OpenAI or Anthropic) to generate replies. Chats are saved so
          Karan can read them and follow up, and if you leave an email address or phone number the
          conversation is emailed to him. Please don&apos;t share sensitive information in the chat.
        </li>
        <li>
          <strong>Analytics:</strong> we use PostHog to understand how visitors use the site
          (for example, which sections are helpful). Data is processed according to{" "}
          <a href="https://posthog.com/privacy" rel="noopener noreferrer">
            PostHog&apos;s privacy policy
          </a>
          . You can opt out of non-essential cookies via the cookie information in our{" "}
          <Link href={siteConfig.legal.cookies}>Cookie Policy</Link>.
        </li>
        <li>
          <strong>Technical data:</strong> standard server and CDN logs (for example IP address,
          user agent, timestamps) for security and reliability. These are retained only as long
          as needed for that purpose.
        </li>
      </ul>

      <h2>Render orders</h2>
      <p>
        When you order renders at <Link href="/renders">/renders</Link>, we collect your name, email, business,
        your brief and the drawings, plans and photos you upload. If you pay, Stripe collects your payment
        details; we only see the payment status and amount. We use this to make your renders, talk to you
        about your order, take payment and keep the records we&apos;re legally required to keep.
      </p>
      <ul>
        <li>
          <strong>Vercel</strong> (USA): website hosting and private file storage.
        </li>
        <li>
          <strong>Google</strong> (USA and other countries): the Gemini API, which drafts renders from your
          files. Under Google&apos;s paid API terms your files aren&apos;t used to train its models; Google keeps
          them for up to 55 days to check for misuse.
        </li>
        <li>
          <strong>Stripe</strong> (USA and other countries): payments.
        </li>
        <li>
          <strong>Resend</strong> (USA): order and review emails.
        </li>
      </ul>
      <p>
        These companies process your information on our behalf and don&apos;t use it for their own purposes. We
        keep order files for 12 months after your order is complete, then delete them; payment and invoice
        records are kept for 7 years, as New Zealand tax law requires. You don&apos;t have to upload anything,
        but we can&apos;t make renders without your drawings. Our forms use Vercel BotID and, where enabled,
        Cloudflare Turnstile to block automated spam; they check signals from your browser and don&apos;t track
        you across other sites. See also our <Link href="/renders/terms">render terms</Link>.
      </p>

      <h2>Where data is stored</h2>
      <p>
        Form and questionnaire submissions, and chats where you leave contact details, are emailed to
        us through <strong>Resend</strong>. These and all chats are stored privately in <strong>Vercel Blob</strong> storage under our account (both in the
        United States). We don&apos;t add you to a mailing list or share your answers. Analytics may be processed in the region configured for our PostHog project.
        We choose providers that meet reasonable security standards; cross-border disclosure is
        limited to what is needed to run the site and respond to you.
      </p>

      <h2>Legal basis & use</h2>
      <p>
        We process personal information to pursue legitimate interests (responding to inquiries,
        operating and improving the website, measuring marketing effectiveness) and, where
        required, with your consent (for example non-essential cookies where applicable). We do
        not sell your personal information.
      </p>

      <h2>Retention</h2>
      <p>
        Inquiry records are kept for as long as needed to deliver services, manage our
        relationship with you, and meet legal or accounting obligations. Analytics events are
        retained according to our analytics provider settings (typically months, not years).
      </p>

      <h2>Your rights</h2>
      <p>
        Under the <strong>Privacy Act 2020</strong> (New Zealand), you may request access to or
        correction of personal information we hold about you. You may also complain to the{" "}
        <a href="https://www.privacy.org.nz/" rel="noopener noreferrer">
          Office of the Privacy Commissioner
        </a>
        . We will respond to reasonable requests without undue delay.
      </p>

      <h2>Security</h2>
      <p>
        We use HTTPS, access-controlled tools, and providers with industry-standard safeguards.
        No method of transmission over the internet is perfectly secure; see also our{" "}
        <Link href={siteConfig.legal.security}>Security</Link> page.
      </p>

      <h2>Updates</h2>
      <p>
        We may update this policy from time to time. The &quot;Last updated&quot; date at the top
        will change when we do. Continued use of the site after changes means you accept the
        revised policy.
      </p>
    </LegalPageShell>
  )
}
