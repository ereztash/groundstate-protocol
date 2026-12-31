import { useState } from "react";
import { Link } from "react-router-dom";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import SectionHead from "@/components/landing/SectionHead";
import { WhatsAppIcon } from "@/components/brand/SocialIcons";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import { otherOf, pairOf, usePageLanguage } from "@/hooks/useHomeLanguage";
import { usePublicUrl } from "@/hooks/usePublicUrl";
import { trackCtaClick, trackEvent } from "@/lib/analytics";
import { BACK_TO_ASKING, SKIP, bidulPromptEn } from "@/lib/bidulPromptEn";
import { whatsappUrl } from "@/lib/contact";
import { DRAFT_WORDS } from "@/data/en/bidul";
import "@/components/worksheet.css";
import "./bidul.css";

/**
 * The five questions as a text to paste into a chat, in English (31.12.2026).
 * The twin of BidulPrompt.tsx: the same sections in the same order, the same
 * look, and nothing promised that the Hebrew page does not promise. The first
 * screen is the text itself and the one button that copies it; nothing is
 * filled in on this page.
 *
 * Two things differ from the Hebrew page, both on purpose. The English pages
 * name no time for a reply, so this one names none. And the text is its own,
 * checked in its own eight scripted conversations with Claude's models, none
 * with the other chats; the page says so.
 *
 * House rules for English copy hold: no "!" in Erez's own sentences, no em or
 * en dashes, no hype words, and no word on payment.
 */
const SITE_ORIGIN = "https://corsys.co.il";
const PATH = "/en/bidul/prompt";
const PROMPT = bidulPromptEn();
const portrait = `${import.meta.env.BASE_URL}portrait.webp`;

// The trail Google shows in place of a bare address: home, the five questions, this page.
const breadcrumbLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_ORIGIN}/en/` },
    { "@type": "ListItem", position: 2, name: "The five questions", item: `${SITE_ORIGIN}/en/bidul/` },
    { "@type": "ListItem", position: 3, name: "The text for a chat", item: `${SITE_ORIGIN}${PATH}/` },
  ],
};

const STEPS = [
  {
    title: "It asks one question, and waits",
    text: `One question per message, in order. To the first one you can answer "${SKIP}".`,
  },
  {
    title: "It quotes a word any competitor would write",
    text: `If you wrote a word like "${DRAFT_WORDS[0]}" or "${DRAFT_WORDS[1]}", it asks once what it means in your work, in one example.`,
  },
  {
    title: "It gives back one page, in your words",
    text: "The sentence you wrote at the top, your answers under it, and one line at the end: read the sentence aloud to one person who knows your work.",
  },
];

type Place = "top" | "bottom";

const BidulPromptEn = () => {
  useDocumentMeta({
    title: "Differentiation prompt: five questions for a chat | COR-SYS",
    description:
      "A text (prompt) to paste into ChatGPT, Claude or Gemini. The chat asks you my five differentiation questions, one at a time, and phrases nothing for you.",
    path: PATH,
    ogTitle: "The five differentiation questions, as a text for a chat",
    ogDescription: "Paste it into a chat, and it only asks. At the end there is one page, in your own words.",
  });

  const pair = pairOf("bidul/prompt");
  usePageLanguage("en", pair);

  const pub = usePublicUrl();
  const [copied, setCopied] = useState<{ at: Place; ok: boolean } | null>(null);

  const onCopy = async (at: Place) => {
    trackEvent("bidul_prompt_en_copy");
    try {
      await navigator.clipboard.writeText(PROMPT);
      setCopied({ at, ok: true });
    } catch {
      setCopied({ at, ok: false });
    }
  };

  // The line is on the page before anything is copied, so a screen reader
  // hears it change; until then it takes no room beside the button.
  const status = (at: Place) => (
    <p
      role="status"
      className={
        copied?.at === at ? "text-sm font-medium leading-relaxed text-foreground" : "sr-only"
      }
    >
      {copied?.at === at &&
        (copied.ok
          ? "The text is copied. Now open a new chat, paste it and send."
          : "The copy did not work. You can select the text and copy it by hand.")}
    </p>
  );

  return (
    <div className="bd-page ld-paper min-h-screen overflow-x-clip text-foreground">
      <a href="#prompt-main" className="skip-to-content">
        Skip to content
      </a>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />

      <SiteHeader lang="en" otherTo={otherOf(pair, "en")} />

      <main id="prompt-main" dir="ltr">
        {/* First screen: who is asking, what the text does, and the one button.
            The text itself stands beside it, whole, so a reader sees what goes
            into the chat before copying it. id="hero" is on the words and the
            button only: it holds the consent banner back while they are on
            screen, and the text below is long. */}
        <section aria-labelledby="prompt-title" className="relative pt-24 pb-14 md:pt-32 md:pb-20">
          <div className="mx-auto grid max-w-6xl items-start gap-10 px-4 sm:px-6 bd-cols-b md:gap-14">
            <div id="hero" className="bp-stick">
              <div className="flex items-center gap-4">
                <img
                  src={pub(portrait)}
                  alt="Portrait: a man in a dark coat and a white shirt, looking straight at the camera, against an olive green background."
                  width={48}
                  height={48}
                  loading="eager"
                  decoding="async"
                  className="h-12 w-12 shrink-0 rounded-full border border-border object-cover"
                />
                <p className="text-sm leading-normal">
                  <span className="block font-bold text-foreground">Erez Tal-Shir</span>
                  <span className="text-muted-foreground">
                    Social worker and technologist, business consultant for freelancers
                  </span>
                </p>
              </div>

              <p className="cor-overline-he mt-8 !text-base">
                A differentiation prompt, five questions for a chat
              </p>

              <h1 id="prompt-title" className="cor-display mt-6 text-foreground">
                My five questions, in your chat
                <span className="cor-point">.</span>
              </h1>

              <p className="cor-body-lg mt-6 max-w-xl font-medium text-foreground">
                You paste the text into a chat, and it asks you the questions I
                ask freelancers when we look for their differentiation: one at
                a time, in my order, and without phrasing a single word for
                you. At the end it gives back one page: your sentence at the
                top, and your answers under it.
              </p>

              <div className="mt-8 flex flex-col gap-4">
                <div>
                  <button
                    type="button"
                    onClick={() => onCopy("top")}
                    aria-describedby="prompt-cta-note"
                    className="ld-cta w-full sm:w-auto"
                  >
                    Copy the text
                  </button>
                </div>
                {status("top")}
                <p id="prompt-cta-note" className="text-sm leading-relaxed text-muted-foreground">
                  Paste it into the chat you already use, for example ChatGPT,
                  Claude or Gemini. There is no sign-up here, and this site does
                  not see what you write there.
                </p>
              </div>
            </div>

            <div className="ld-sheet p-6 sm:p-8">
              <h2 className="text-xs font-bold text-primary">The text, as it is copied</h2>
              <pre dir="ltr" className="bp-text mt-4">
                {PROMPT}
              </pre>
              <div className="mt-6 flex flex-col gap-2 border-t border-foreground/15 pt-4 sm:flex-row sm:items-center sm:gap-6">
                <button type="button" onClick={() => onCopy("bottom")} className="bd-textbtn">
                  Copy the text
                </button>
                {status("bottom")}
              </div>
            </div>
          </div>
        </section>

        {/* What the chat does with it, in the three things a reader will see. */}
        <section aria-labelledby="after-title" className="ld-desk ld-section">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <SectionHead label="After you paste" />
            <h2 id="after-title" className="cor-title mt-6 text-foreground">
              What happens in the chat after you paste.
            </h2>
            <ol className="mt-8 grid gap-6 md:grid-cols-3">
              {STEPS.map((step, i) => (
                <li key={step.title} className="ld-sheet p-6">
                  <p className="text-xs font-bold text-primary">{i + 1}</p>
                  <h3 className="bd-q mt-2">{step.title}</h3>
                  <p className="mt-4 text-sm leading-relaxed text-foreground">{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Why the text forbids the one thing a chat does first. The finding is
            the one /en/bidul gives, in the same words. */}
        <section aria-labelledby="why-title" className="ld-section">
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <SectionHead label="Why only ask" />
            <h2 id="why-title" className="cor-title mt-6 text-foreground">
              A chat can write you a differentiation sentence right away. The
              text asks it not to.
            </h2>
            <p className="cor-body-lg mt-6 text-foreground">
              When you ask a chat for a differentiation sentence, it writes
              one. It was not in your meetings, so its sentence comes neither
              from a client you had nor from something you did for them.
            </p>
            <p className="cor-body-lg mt-4 text-foreground">
              I went through the transcripts of my sessions, move by move. When I
              worked with what the client said, they rephrased it in their own
              words more often than when I brought them a tool or an explanation
              of my own. When I offered wording of my own, there were times it
              was turned down on the spot.
            </p>
            <p className="cor-body-lg mt-4 text-foreground">
              That is why the text asks the chat only to ask. Even when you ask
              it for a wording, it is meant to answer that the sentence has to
              come from your own words.
            </p>
          </div>
        </section>

        {/* What the text cannot promise, said plainly, and the step that covers it. */}
        <section aria-labelledby="limits-title" className="ld-band-sheet ld-section">
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <SectionHead label="What the text does not promise" />
            <h2 id="limits-title" className="cor-title mt-6 text-foreground">
              A chat can drift from the text, and it does not hear what is
              between the lines.
            </h2>
            <ul className="bp-limits mt-6">
              <li>
                If the chat starts phrasing for you, write to it: "{BACK_TO_ASKING}"
              </li>
              <li>
                The text was checked in eight conversations with Claude's models.
                With ChatGPT and with Gemini it was not checked.
              </li>
              <li>
                What you write in the chat is kept by whoever runs it, according
                to your settings there. This site does not see the conversation.
              </li>
              <li>
                The text asks the chat not to interpret your answers. What you
                cut short, and what you said only in passing, stays there with
                no one having heard it.
              </li>
            </ul>

            <p className="cor-body-lg mt-8 text-foreground">
              Send me the sentence that came out, and I'll tell you what I hear
              in it.
            </p>
            <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
              <a
                href={whatsappUrl("en", "sentence")}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackCtaClick("whatsapp_en_bidul_prompt")}
                className="ld-cta w-full shrink-0 sm:w-auto"
              >
                <WhatsAppIcon className="h-5 w-5 shrink-0" />
                Send me the sentence
                <span className="sr-only"> (opens WhatsApp)</span>
              </a>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Would you rather the writing stay in your browser?{" "}
                <Link to="/en/bidul/" className="ld-link">
                  The same five questions, as a page on the site
                </Link>
                .
              </p>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter lang="en" callLine={false} otherTo={otherOf(pair, "en")} />
    </div>
  );
};

export default BidulPromptEn;
