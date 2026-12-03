import InsightArticle from "./InsightArticle";
import { insights } from "@/lib/insightsHe";

/** /insights/:slug, the Hebrew articles, with the Hebrew text only (3.12). */
const InsightArticleHe = () => <InsightArticle lang="he" list={insights} />;

export default InsightArticleHe;
