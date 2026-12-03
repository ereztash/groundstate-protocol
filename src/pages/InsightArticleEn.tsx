import InsightArticle from "./InsightArticle";
import { insightsEn } from "@/lib/insightsEn";

/** /en/insights/:slug, the English articles (2.12). One page, two languages. */
const InsightArticleEn = () => <InsightArticle lang="en" list={insightsEn} />;

export default InsightArticleEn;
