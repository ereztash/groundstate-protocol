import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import NoiseToCoherence from "@/components/about/NoiseToCoherence";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import { otherOf, pairOf, usePageLanguage } from "@/hooks/useHomeLanguage";
import { ArrowLeft, ArrowRight } from "lucide-react";
import "./about.css";

const SITE_ORIGIN = "https://corsys.co.il";

/**
 * /about — an experiential, scroll-driven telling of who Erez is. A single
 * "coherence" visual stays pinned while the story steps scroll past it; the
 * visual resolves from noise to aligned rows as you read (the same "two worlds
 * becoming one shape" the copy describes).
 *
 * The scroll handler writes a 0→1 progress to `--p` on the pinned container
 * (rAF-throttled, GPU transforms only — see `.about-shard` in about.css) and
 * tracks the active step for text emphasis. Under prefers-reduced-motion the
 * visual is pinned to its coherent end-state and no scroll animation runs; the
 * prerenderer captures the static (noise) top-of-page state. A Person JSON-LD
 * block is rendered inline so it bakes into the static HTML.
 */

type Step = {
  overline?: string;
  title?: string;
  body: string;
  lead?: string;
  link?: { to: string; label: string };
};

/**
 * The story, rewritten 2026-09-29 from Erez's own documents: his CV, his
 * self-description, the COR-SYS vision document and the method paper. The
 * previous version told the arc (human side, then structure) without a single
 * fact a reader could hold on to. Every step below is a fact from those
 * documents, or his own framing of it ("ראיתי פער. בניתי ממשק.").
 *
 * Deliberately left out: the bookstore revenue figure (self-reported, no
 * record; refutedClaims bans unattributed revenue increases), and personal
 * details from private documents that he has not published himself.
 */
const STEPS_HE: Step[] = [
  {
    overline: "אודות",
    title: "ארז טל-שיר",
    body: "עובד סוציאלי טכנולוגי. יועץ עסקי לעצמאים.",
  },
  {
    lead: "איך הגעתי לכאן",
    body: "מ-2015 אני עובד עם נוער. למדתי עבודה סוציאלית בתל-חי, במסלול דחק וטראומה.",
  },
  {
    body: "במקביל ניהלתי סניף של צומת ספרים.",
  },
  {
    lead: "אוקטובר 2023",
    body: "הייתי אחראי על החינוך הבלתי פורמלי של נוער שדרות באחד המלונות בים המלח, עד ינואר 2024.",
  },
  {
    body: "שם למדתי, צעד אחרי צעד, לבנות אפליקציות. זה התחיל באפליקציות למדריכים.",
  },
  {
    lead: "למה COR-SYS",
    body: "COR, על שם תיאוריית שימור המשאבים של הובפול. אנשים שומרים על משאבים, והפסד כואב להם יותר מרווח באותו גודל. SYS, כי אני חושב שהכל צריך להיכנס בתוך מבנה.",
  },
  {
    body: "כשהתחלתי לייעץ לעצמאים פגשתי הרבה אנשים שיודעים דברים שאחרים לא, ואין להם משפט אחד שהם יכולים להגיד ללקוח.",
  },
  {
    // The million-shekel retail claim was removed from OriginStorySection
    // because no evidence exists for it, and the landing tells the visitor
    // every figure is "ניתנות לאימות". The same sentence was still live here.
    // Removed for the same reason, not rephrased.
    lead: "מה שיש",
    body: "את הרצף לעצמאים בניתי השנה, בארבעה שלבים.",
  },
  {
    lead: "מאיפה הרעיון",
    body: "על הרעיון של מקור משמעות אחד, ולמה דווקא אני, כתבתי בנפרד.",
    link: { to: "/insights/one-source-of-meaning/", label: "מסעותיו של ארז" },
  },
];

/** The same story in English (3.12), fact for fact. */
const STEPS_EN: Step[] = [
  {
    overline: "About",
    title: "Erez Tal-Shir",
    body: "Social worker and technologist. Business consultant for freelancers.",
  },
  {
    lead: "How I got here",
    body: "Since 2015 I have worked with young people. I studied social work at Tel-Hai College, in the stress and trauma track.",
  },
  {
    body: "At the same time, I managed a branch of Tzomet Sfarim, an Israeli bookstore chain.",
  },
  {
    lead: "October 2023",
    body: "I was in charge of informal education for the young people of Sderot at one of the hotels at the Dead Sea, until January 2024.",
  },
  {
    body: "There I learned, step by step, to build apps. It started with apps for the youth counselors.",
  },
  {
    lead: "Why COR-SYS",
    body: "COR, after Hobfoll's Conservation of Resources theory. People hold on to resources, and a loss hurts them more than a gain of the same size. SYS, because I think everything needs to fit inside a structure.",
  },
  {
    body: "When I started advising freelancers, I met many people who know things others do not, and who have no single sentence they can say to a client.",
  },
  {
    lead: "What there is",
    body: "This year I built the program for freelancers, in four stages.",
  },
  {
    lead: "Where the idea came from",
    body: "I wrote separately about the idea of one source of meaning, and why it is me who does this.",
    link: { to: "/en/insights/one-source-of-meaning/", label: "Erez's journeys" },
  },
];

const T = {
  he: {
    title: "אודות, ארז טל-שיר | COR-SYS",
    description:
      "עובד סוציאלי טכנולוגי ויועץ עסקי לעצמאים. איך שני עולמות, נרטיב אנושי ומבנה עסקי, הפכו לשיטה אחת. הסיפור מאחורי COR-SYS.",
    path: "/about",
    skip: "דילוג לתוכן",
    story: "הסיפור מאחורי COR-SYS",
    ctaTitle: "רוצים לבדוק מאיפה נכון להתחיל?",
    ctaBody: "השיחה נמשכת 30 דקות, ובסופה אני רוצה שיהיה ברור מאיפה מתחילים, ואם יש בכלל התאמה.",
    ctaButton: "לתיאום שיחת התאמה, 30 דקות",
    person: {
      name: "ארז טל-שיר",
      jobTitle: "עובד סוציאלי טכנולוגי, יועץ עסקי לעצמאים",
      description:
        "עובד סוציאלי טכנולוגי ויועץ עסקי לעצמאים. משלב נרטיב אנושי עם מבנה עסקי, המתודולוגיה של COR-SYS.",
      knowsAbout: ["בידול", "תמחור", "מיצוב", "התערבות התנהגותית"],
      college: "המכללה האקדמית תל-חי",
    },
  },
  en: {
    title: "About, Erez Tal-Shir | COR-SYS",
    description:
      "Social worker and technologist, and business consultant for freelancers. How two worlds, a human story and a business structure, became one method. The story behind COR-SYS.",
    path: "/en/about",
    skip: "Skip to content",
    story: "The story behind COR-SYS",
    ctaTitle: "Want to check where to start?",
    // No word on payment in English copy (2.12), so the call is described by
    // what it gives.
    ctaBody: "A 30-minute call. I want it to be clear by the end of it where to start, and whether there is a fit at all.",
    ctaButton: "Book a fit call, 30 min",
    person: {
      name: "Erez Tal-Shir",
      jobTitle: "Social worker and technologist, business consultant for freelancers",
      description:
        "Social worker and technologist, and business consultant for freelancers. He brings a human story together with a business structure: the COR-SYS method.",
      knowsAbout: ["Differentiation", "Pricing", "Positioning", "Behavioral intervention"],
      college: "Tel-Hai Academic College",
    },
  },
} as const;

const clamp = (v: number, lo: number, hi: number) =>
  v < lo ? lo : v > hi ? hi : v;

/** /about, and /en/about with `lang="en"` (3.12). */
const About = ({ lang = "he" }: { lang?: "he" | "en" }) => {
  const t = T[lang];
  const en = lang === "en";
  const STEPS = en ? STEPS_EN : STEPS_HE;
  const Arrow = en ? ArrowRight : ArrowLeft;
  useDocumentMeta({ title: t.title, description: t.description, path: t.path });
  const pair = pairOf("about");
  usePageLanguage(lang, pair);

  const reduced = useReducedMotion();
  const sceneRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef(0);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const sticky = stickyRef.current;
    if (!sticky) return;

    // Reduced motion: pin the coherent end-state, reveal all steps, no scrubbing.
    if (reduced) {
      sticky.style.setProperty("--p", "1");
      setActive(STEPS.length - 1);
      return;
    }
    // Prerender: leave the default (noise) static state baked in.
    if ((window as unknown as { __PRERENDER__?: boolean }).__PRERENDER__) return;

    let raf = 0;
    const update = () => {
      const scene = sceneRef.current;
      if (!scene) return;
      const rect = scene.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      const p =
        total > 0
          ? clamp(-rect.top / total, 0, 1)
          : rect.top <= 0
            ? 1
            : 0;
      sticky.style.setProperty("--p", p.toFixed(4));

      const idx = clamp(Math.floor(p * STEPS.length), 0, STEPS.length - 1);
      if (idx !== activeRef.current) {
        activeRef.current = idx;
        setActive(idx);
      }
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [reduced, STEPS.length]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: t.person.name,
    url: `${SITE_ORIGIN}${t.path}/`,
    jobTitle: t.person.jobTitle,
    description: t.person.description,
    knowsAbout: t.person.knowsAbout,
    alumniOf: { "@type": "CollegeOrUniversity", name: t.person.college },
    worksFor: { "@type": "Organization", name: "COR-SYS" },
  };

  return (
    // overflow-x-CLIP (not -hidden): hidden would make this wrapper a scroll
    // container, which silently disables position:sticky for the pinned scene.
    <div className="min-h-screen overflow-x-clip bg-background text-foreground">
      <a href="#about-main" className="skip-to-content">
        {t.skip}
      </a>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <SiteHeader lang={lang} otherTo={otherOf(pair, lang)} />

      <main id="about-main" dir={en ? "ltr" : "rtl"}>
        {/* Scrollytelling scene: pinned visual + stepped copy scrolling over it. */}
        <section
          ref={sceneRef}
          className="about-scene dark relative bg-background text-foreground"
          aria-label={t.story}
        >
          <div
            ref={stickyRef}
            className="pointer-events-none sticky top-0 flex h-screen items-center justify-center overflow-hidden"
          >
            <NoiseToCoherence className="h-[min(78vh,78vw)] w-[min(78vh,78vw)] opacity-90" />
          </div>

          {/* Steps are pulled up over the pinned visual (inline styles so the
              overlap/scrub length don't depend on arbitrary Tailwind classes). */}
          <div className="relative z-10" style={{ marginTop: "-100vh" }}>
            {STEPS.map((step, i) => (
              <div
                key={i}
                className="flex items-center justify-center px-6"
                style={{ minHeight: "100vh" }}
              >
                <div
                  data-dim={reduced || active === i ? undefined : ""}
                  className={`about-step max-w-xl rounded-2xl border border-border/60 bg-background/70 p-7 shadow-sm backdrop-blur-md transition-all duration-500 md:p-9 ${
                    step.title ? "text-center" : "text-start"
                  } ${
                    reduced || active === i ? "translate-y-0" : "translate-y-1"
                  }`}
                >
                  {step.overline && <p className="cor-overline-he">{step.overline}</p>}
                  {step.lead && !step.overline && (
                    <p className="cor-overline-he">{step.lead}</p>
                  )}
                  {step.title && (
                    <h1 className="cor-display mt-3 text-foreground">{step.title}</h1>
                  )}
                  <p
                    className={`${
                      step.title
                        ? "mt-4 cor-body-lg text-foreground"
                        : "text-lg font-medium leading-relaxed text-foreground sm:text-xl sm:leading-relaxed"
                    }`}
                  >
                    {step.body}
                  </p>
                  {step.link && (
                    <Link
                      to={step.link.to}
                      className="group mt-5 inline-flex items-center gap-1 text-sm font-semibold text-primary"
                    >
                      {step.link.label}
                      <Arrow
                        className={`h-4 w-4 transition-transform duration-200 ${
                          en ? "group-hover:translate-x-1" : "group-hover:-translate-x-1"
                        }`}
                        aria-hidden="true"
                      />
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Single CTA — the whole site funnels to the fit call. */}
        <section dir={en ? "ltr" : "rtl"} className="mx-auto max-w-3xl px-6 pb-20 pt-16">
          <div className="rounded-xl border border-accent/25 bg-card/60 p-6 text-start md:p-8">
            <p className="cor-heading text-foreground">{t.ctaTitle}</p>
            <p className="mt-3 text-sm leading-relaxed text-foreground">{t.ctaBody}</p>
            {en ? (
              // A full load of /en/#book: the English home page lands on its
              // prerendered booking section by itself (as in SiteHeader).
              <a href="/en/#book" className="ld-cta mt-6">
                {t.ctaButton}
              </a>
            ) : (
              <Link to="/#book" className="ld-cta mt-6">
                {t.ctaButton}
              </Link>
            )}
          </div>
        </section>
      </main>

      <SiteFooter lang={lang} otherTo={otherOf(pair, lang)} />
    </div>
  );
};

export default About;
