import { lazy, Suspense, useEffect, type ComponentType } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import Landing from "./pages/Landing";
import ErrorBoundary from "./components/ErrorBoundary";
import ConsentBanner from "./components/ConsentBanner";
import WhatsAppFloat from "./components/WhatsAppFloat";

// Landing is the entry route on every visit, so it stays eager — lazy()
// would add a Suspense flash on the first paint. Privacy and NotFound are
// secondary routes loaded only when navigated to, so they ship in separate
// chunks.
const Privacy = lazy(() => import("./pages/Privacy"));
const Accessibility = lazy(() => import("./pages/Accessibility"));
const Methodology = lazy(() => import("./pages/Methodology"));
const InsightsIndex = lazy(() => import("./pages/InsightsIndex"));
const InsightArticle = lazy(() => import("./pages/InsightArticleHe"));
const About = lazy(() => import("./pages/About"));
const Bidul = lazy(() => import("./pages/Bidul"));
const BidulPrompt = lazy(() => import("./pages/BidulPrompt"));
const NotFound = lazy(() => import("./pages/NotFound"));
const LandingEn = lazy(() => import("./pages/LandingEn"));
const BidulEn = lazy(() => import("./pages/BidulEn"));
const BidulPromptEn = lazy(() => import("./pages/BidulPromptEn"));
// The English articles (2.12): content/en/insights, under the Hebrew slugs.
const InsightsIndexEn = lazy(() => import("./pages/InsightsIndexEn"));
const InsightArticleEn = lazy(() => import("./pages/InsightArticleEn"));
/**
 * Internal capture tool, holding client case detail.
 *
 * GitHub Pages is a static host with no request layer, so there is nowhere to
 * check a credential and nothing that can answer 401. Hiding the route in the UI
 * would leave the code — and the form — one URL guess away. The only protection
 * a static host can actually enforce is absence: the route is compiled out, so
 * in a normal production build the chunk does not exist and /case-intake falls
 * through to the 404 page.
 *
 * It stays available in dev. Setting VITE_ENABLE_CASE_INTAKE=1 at build time
 * includes it, which is for a host that can put a real credential in front of
 * it. Do not set it for the Pages deploy.
 */
const CASE_INTAKE_ENABLED =
  import.meta.env.DEV || import.meta.env.VITE_ENABLE_CASE_INTAKE === "1";
const CaseIntake = CASE_INTAKE_ENABLED
  ? lazy(() => import("./pages/CaseIntake"))
  : null;
/** Same gate: an internal review surface, not part of the public site. */
const GuaranteeReview = CASE_INTAKE_ENABLED
  ? lazy(() => import("./pages/GuaranteeReview"))
  : null;

/**
 * Reset scroll to the top on client-side navigation. Without this, following a
 * cross-page link from a page bottom (e.g. the footer nav) lands the reader at
 * the previous scroll offset on the new page. Hash targets (e.g.
 * /#book) are left alone so they scroll to their anchor instead.
 */
const ScrollToTop = () => {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) return;
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
};

/**
 * One count per page, for every visitor, with no cookie (lib/counter.ts). The
 * hash is left out: /#book is the same page as /. The counter and the visit's
 * events are their own chunk, loaded after the page, so the first paint carries
 * none of it (29.11: the initial payload sat at its ceiling).
 */
const CountPage = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    void import("./lib/counter").then((m) => m.countPage());
  }, [pathname]);
  return null;
};

// vite.config.ts builds with a RELATIVE base ("./") so one artifact works at a
// domain root and at a project sub-path. That makes import.meta.env.BASE_URL
// "./", which is not a valid router basename. Derive the real absolute mount
// path from this bundled module's own URL instead: chunks live at
// "<base>/assets/<chunk>.js", so "../" resolves to "<base>/" — yielding "/" at
// a root deploy and "/groundstate-protocol/" on GitHub Pages, with nothing
// hardcoded. In dev the module is "/src/App.tsx", so "../" → "/".
//
// The "../" is held in a variable on purpose. Vite's dev server special-cases
// the *literal* form `new URL("<literal>", import.meta.url)` as an asset
// reference and rewrites it to the on-disk path "/@fs/<abs project dir>". That
// made the router basename "/@fs/home/.../groundstate-protocol", which no URL
// starts with, so <BrowserRouter> matched nothing and `npm run dev` rendered a
// blank page. A non-literal first argument sidesteps that transform; the
// production build already leaves the expression untouched (it can't be
// resolved at build time), so runtime behaviour there is unchanged.
const moduleParentPath = "../";
const routerBasename = new URL(moduleParentPath, import.meta.url).pathname;

/**
 * A lazily loaded page inside its own Suspense boundary. `props` lets one
 * page serve both languages from one chunk (3.12: about, privacy and
 * accessibility take `lang="en"`), with no extra entry in the import map the
 * initial payload carries.
 */
const lazyRoute = <P extends object>(Page: ComponentType<P>, props?: P) => (
  <Suspense fallback={null}>
    <Page {...(props ?? ({} as P))} />
  </Suspense>
);

const App = () => (
  <ErrorBoundary>
    {/* basename is derived from the bundle URL (see routerBasename above),
        so routes resolve correctly whether the app is served from "/" or a
        subpath like /groundstate-protocol/ on GitHub Pages. */}
    <BrowserRouter basename={routerBasename}>
      <ScrollToTop />
      <CountPage />
      {/* Each lazy route carries its own Suspense boundary; the landing page
          has none above it. That is what lets main.tsx hydrate the
          prerendered landing page: hydration expects ReactDOMServer's
          <!--$--> markers around every boundary it passes through, and a
          browser snapshot has none, so one shared boundary here made every
          hydration fail (React #418) and re-render the page from scratch. */}
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/en" element={lazyRoute(LandingEn)} />
        <Route path="/en/insights" element={lazyRoute(InsightsIndexEn)} />
        <Route path="/en/insights/:slug" element={lazyRoute(InsightArticleEn)} />
        <Route path="/en/protocol" element={lazyRoute(Methodology, { lang: "en" })} />
        <Route path="/en/about" element={lazyRoute(About, { lang: "en" })} />
        <Route path="/en/privacy" element={lazyRoute(Privacy, { lang: "en" })} />
        <Route path="/en/accessibility" element={lazyRoute(Accessibility, { lang: "en" })} />
        <Route path="/en/bidul" element={lazyRoute(BidulEn)} />
        <Route path="/en/bidul/prompt" element={lazyRoute(BidulPromptEn)} />
        <Route path="/protocol" element={lazyRoute(Methodology)} />
        <Route path="/insights" element={lazyRoute(InsightsIndex)} />
        <Route path="/insights/:slug" element={lazyRoute(InsightArticle)} />
        <Route path="/about" element={lazyRoute(About)} />
        <Route path="/bidul" element={lazyRoute(Bidul)} />
        <Route path="/bidul/prompt" element={lazyRoute(BidulPrompt)} />
        <Route path="/privacy" element={lazyRoute(Privacy)} />
        <Route path="/accessibility" element={lazyRoute(Accessibility)} />
        {CASE_INTAKE_ENABLED && CaseIntake && (
          <Route path="/case-intake" element={lazyRoute(CaseIntake)} />
        )}
        {CASE_INTAKE_ENABLED && GuaranteeReview && (
          <Route path="/guarantee-review" element={lazyRoute(GuaranteeReview)} />
        )}
        {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
        <Route path="*" element={lazyRoute(NotFound)} />
      </Routes>
      {/* Privacy-by-default consent gate. Lives inside BrowserRouter
          because it links to /privacy. Shows once (until a choice is
          stored), then inits analytics + Clarity only on accept. */}
      <ConsentBanner />
      <WhatsAppFloat />
    </BrowserRouter>
  </ErrorBoundary>
);

export default App;
