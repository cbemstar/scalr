import type { Metadata } from "next"
import Link from "next/link"

import { LegalPage } from "@/components/v4/legal-page"
import { siteConfig } from "@/config/site"

export const metadata: Metadata = {
  title: { absolute: `Privacy policy | ${siteConfig.name}` },
  description: `How ${siteConfig.name} collects, uses, and protects your information.`,
  alternates: { canonical: siteConfig.legal.privacy },
}

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy policy"
      lead={`${siteConfig.name} is committed to handling personal information responsibly and in line with New Zealand law.`}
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
          <strong>Contact form:</strong> your name, email, optional phone number and business name, the
          topic and your message. This is used only to reply to you.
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
          <strong>Visitor statistics:</strong> only if you accept cookies. Google Analytics and PostHog then collect
          the pages you open and what you do on them, how you found us, your IP address, your approximate location, and
          details of your browser and device. We use this to improve the site and see what brings enquiries. See{" "}
          <a href="https://policies.google.com/technologies/partner-sites" rel="noopener noreferrer">
            how Google uses this information
          </a>{" "}
          and{" "}
          <a href="https://posthog.com/privacy" rel="noopener noreferrer">
            PostHog&apos;s privacy policy
          </a>
          , or change your answer on our <Link href={`${siteConfig.legal.cookies}#choice`}>cookie policy</Link> page.
        </li>
        <li>
          <strong>Ads on Facebook and Instagram:</strong> what you tell us in a form inside one of our ads and, only if
          you accept cookies, information Meta&apos;s pixel collects on this site. See{" "}
          <a href="#meta-ads">Facebook and Instagram ads</a> below.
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
          <strong>Google Drive</strong> (USA and other countries): storage for finished renders and order
          archives. Your download links for finished renders point to files in our Google Drive.
        </li>
        <li>
          <strong>Stripe</strong> (USA and other countries): payments.
        </li>
        <li>
          <strong>Resend</strong> (USA): order and review emails.
        </li>
      </ul>
      <p>
        Vercel, Google and Resend process your information on our behalf and don&apos;t use it for their own
        purposes. Stripe also uses some payment information for its own purposes, such as preventing fraud, under{" "}
        <a href="https://stripe.com/privacy" rel="noopener noreferrer">
          Stripe&apos;s privacy policy
        </a>
        . We keep order files in our private archive after your order is complete, so clients can download them
        again and we can pick up later changes, and we delete them whenever a client asks; payment and invoice
        records are kept for 7 years, as New Zealand tax law requires. You don&apos;t have to upload anything,
        but we can&apos;t make renders without your drawings. Our forms use Vercel BotID and, where enabled,
        Cloudflare Turnstile to block automated spam; they check signals from your browser and don&apos;t track
        you across other sites. See also our <Link href="/renders/terms">render terms</Link>.
      </p>

      <h2 id="meta-ads">Facebook and Instagram ads</h2>
      <p>
        We advertise on Facebook and Instagram, which Meta runs, and we&apos;d like to know which ads lead to enquiries
        and orders.
      </p>
      <h3>When you visit this site</h3>
      <p>
        Meta&apos;s pixel only loads if you accept cookies. If you reject them, or your browser sends a Global Privacy Control signal, it
        doesn&apos;t load and we send Meta nothing about your visit. If you accept, Meta receives:
      </p>
      <ul>
        <li>the public pages you visit here and when, your IP address, and details of your browser and device;</li>
        <li>
          IDs that Meta keeps in cookies in your browser: one for the browser and, if you came from one of our ads, one
          for that click;
        </li>
        <li>
          that you sent an enquiry, and whether it came from the contact form, the Start here questionnaire, the renders
          form or the chat;
        </li>
        <li>that a render order was paid, and its total in New Zealand dollars;</li>
        <li>
          your email address when you send an enquiry or pay for an order, scrambled (hashed) before it leaves our
          server, so Meta can match it to an account if you have one.
        </li>
      </ul>
      <p>
        We don&apos;t send Meta your messages, answers, drawings, file names or project details, and the pixel
        doesn&apos;t load on the private pages where clients see their renders or reports.
      </p>
      <p>
        Meta uses this to show us which ads work and to choose who sees our ads. It also uses it for its own purposes,
        including ads from other businesses, under{" "}
        <a href="https://www.facebook.com/privacy/policy/" rel="noopener noreferrer">
          Meta&apos;s privacy policy
        </a>
        . Meta stores information in the United States and other countries, where privacy law can differ from New
        Zealand&apos;s.
      </p>
      <p>
        You can change your answer at any time on our <Link href={`${siteConfig.legal.cookies}#choice`}>cookie policy</Link>{" "}
        page. Rejecting cookies stops anything more from that browser. A render order you sent after accepting is still counted
        when it&apos;s paid, unless you ask us not to.
      </p>
      <h3>When you fill in a form inside an ad</h3>
      <p>
        Some of our ads open a form in Facebook or Instagram. If you send one, Meta collects your name, work email,
        company name and your answers about the project (what you&apos;re selling, when marketing starts and which
        drawings you have) and passes them to us, with the ad it came from. We use them only to reply to you and suggest
        a pack. Meta also keeps a copy and handles it under its own privacy policy. You can ask us to see, correct or
        delete what we hold.
      </p>

      <h2>Where data is stored</h2>
      <p>
        Form and questionnaire submissions, and chats where you leave contact details, are emailed to
        us through <strong>Resend</strong>. These and all chats are stored privately in <strong>Vercel Blob</strong> storage under our account (both in the
        United States). We don&apos;t add you to a mailing list or share your answers.{" "}
        <a href="#meta-ads">Facebook and Instagram ads</a> above says what Meta receives. Visitor statistics are stored by PostHog in the United States, and by Google in the United States and other countries.
        We choose providers that meet reasonable security standards; cross-border disclosure is
        limited to what is needed to run the site and respond to you.
      </p>

      <h2>Legal basis & use</h2>
      <p>
        We process personal information to pursue legitimate interests (responding to inquiries,
        operating and improving the website, measuring marketing effectiveness) and, where
        required, with your consent (for example statistics and ad cookies, which only load if you accept them). We do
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
        We may update this policy from time to time. The &quot;Last updated&quot; date
        will change when we do. Continued use of the site after changes means you accept the
        revised policy.
      </p>
    </LegalPage>
  )
}
