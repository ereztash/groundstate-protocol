import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
import SiteHeader from "@/components/SiteHeader";
import { usePageLanguage } from "@/hooks/useHomeLanguage";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";

/**
 * 3.12, the whole site in English: a wrong address under /en/ answers in
 * English and sends the reader to the English home page. GitHub Pages serves
 * the same 404.html for every missing address, so the language comes from the
 * path, not from a route.
 */
const T = {
  he: {
    tab: "הדף לא נמצא | COR-SYS",
    overline: "שגיאה 404",
    title: "הדף לא נמצא",
    body: "הקישור שגוי או שהדף הוסר. אפשר להמשיך מעמוד הבית.",
    home: "חזרה לעמוד הבית",
    to: "/",
  },
  en: {
    tab: "Page not found | COR-SYS",
    overline: "Error 404",
    title: "Page not found",
    body: "The link is wrong or the page was removed. You can continue from the home page.",
    home: "Back to the home page",
    to: "/en/",
  },
} as const;

const langOfPath = (pathname: string): "he" | "en" =>
  /^\/en(\/|$)/.test(pathname) ? "en" : "he";

const NotFound = () => {
  const location = useLocation();
  const lang = langOfPath(location.pathname);
  const t = T[lang];
  usePageLanguage(lang, null);
  // 31.12: the tab kept the home page's title, since 404.html is a copy of the
  // home page until the app starts. The page now names itself and asks to
  // stay out of the index.
  useDocumentMeta({ title: t.tab, robots: "noindex" });

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div dir={lang === "en" ? "ltr" : "rtl"} className="flex min-h-screen flex-col bg-background text-foreground">
      <SiteHeader lang={lang} />
      <div className="flex flex-1 items-center justify-center px-6 pt-16 text-center">
        <div>
          <p className="cor-overline-he">{t.overline}</p>
          <h1 className="cor-display mt-4 text-foreground">{t.title}</h1>
          <p className="mt-4 text-muted-foreground">{t.body}</p>
          <Link to={t.to} className="ld-cta mt-8">
            {t.home}
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
