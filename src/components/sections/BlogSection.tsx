import { useState } from 'react';
import { BookOpen, ArrowRight, Leaf } from 'lucide-react';
import { BLOG_ARTICLES } from '../../data/catalog';

interface BlogSectionProps {
  highlightedTargetId?: string | null;
  onBookConsult: () => void;
  onBrowseRemedies: () => void;
}

export function BlogSection({
  highlightedTargetId,
  onBookConsult,
  onBrowseRemedies,
}: BlogSectionProps) {
  const [selectedTopic, setSelectedTopic] = useState<string>('All');
  const topics = ['All', ...BLOG_ARTICLES.map((a) => a.category)];

  const filteredArticles =
    selectedTopic === 'All'
      ? BLOG_ARTICLES
      : BLOG_ARTICLES.filter((a) => a.category === selectedTopic);

  return (
    <section
      id="blog-section"
      className={`bg-white py-8 sm:py-12 border-b border-stone-200 scroll-mt-40 transition-all ${
        highlightedTargetId === 'blog-section' ? 'ring-4 ring-[#E5C143] ring-inset' : ''
      }`}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#064E2B] text-white rounded-2xl p-6 sm:p-8 mb-7 flex flex-col md:flex-row md:items-center justify-between gap-5 shadow-md">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-[#E5C143] text-xs font-bold uppercase tracking-wide">
              <BookOpen className="w-4 h-4" />
              <span>Unani Wellness Library</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Karar Matab Hikmat Journal
            </h1>
            <p className="text-sm text-emerald-100/90 leading-relaxed">
              Practical guides on Tibb-e-Unani remedies, seasonal botanical habits, Arq distillates, and classical Majoon preparations.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onBookConsult}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#E5C143] hover:bg-[#D8B135] text-[#112A1B] text-xs font-bold transition-colors cursor-pointer"
            >
              <Leaf className="w-3.5 h-3.5" />
              <span>Free Hakeem Consult</span>
            </button>
            <button
              type="button"
              onClick={onBrowseRemedies}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-white border border-white/25 text-xs font-bold transition-colors cursor-pointer"
            >
              <span>Shop Remedies</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Topic Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 mb-6">
          {topics.map((topic) => (
            <button
              key={topic}
              type="button"
              onClick={() => setSelectedTopic(topic)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                selectedTopic === topic
                  ? 'bg-[#064E2B] text-white'
                  : 'bg-[#FAF4DF] border border-[#E5CE8B] text-[#112A1B] hover:bg-[#DCEEE1]'
              }`}
            >
              {topic}
            </button>
          ))}
        </div>

        {/* Articles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredArticles.map((article) => (
            <article
              key={article.id}
              id={`article-${article.id}`}
              className="p-5 rounded-2xl border border-stone-200 bg-[#FAF4DF]/45 hover:border-[#064E2B]/40 transition-colors flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-xs text-stone-500">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#DCEEE1] text-[#064E2B] font-bold">
                    {article.category}
                  </span>
                  <span className="font-medium">{article.readTime}</span>
                </div>
                <h2 className="text-lg font-bold text-stone-900 leading-snug">
                  {article.title}
                </h2>
                <p className="text-sm text-stone-600 leading-relaxed">
                  {article.excerpt}
                </p>
                <ul className="space-y-1.5 pt-2 border-t border-stone-200/80">
                  {article.points.map((pt, idx) => (
                    <li key={idx} className="text-xs text-stone-700 flex items-start gap-2">
                      <span className="text-[#064E2B] font-bold">•</span>
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-2 flex items-center justify-between border-t border-stone-200/70">
                <button
                  type="button"
                  onClick={onBookConsult}
                  className="text-xs font-bold text-[#064E2B] hover:underline underline-offset-2 cursor-pointer"
                >
                  Ask Hakeem about this
                </button>
                <button
                  type="button"
                  onClick={onBrowseRemedies}
                  className="inline-flex items-center gap-1 text-xs font-bold text-stone-700 hover:text-[#064E2B] cursor-pointer"
                >
                  <span>View Remedies</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
