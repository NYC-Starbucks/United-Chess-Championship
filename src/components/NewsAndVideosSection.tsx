import React, { useState } from 'react';
import { ExternalLink, Newspaper, Play, Youtube, X } from 'lucide-react';
import { NewsArticle, VideoUpdate } from '../lib/types';
import { extractYouTubeVideoId } from '../lib/validation';

interface NewsAndVideosSectionProps {
  articles: NewsArticle[];
  videos: VideoUpdate[];
  youtubeChannelUrl?: string;
}

export const NewsAndVideosSection: React.FC<NewsAndVideosSectionProps> = ({
  articles,
  videos,
  youtubeChannelUrl,
}) => {
  const [activeArticle, setActiveArticle] = useState<NewsArticle | null>(null);
  const [activeVideo, setActiveVideo] = useState<VideoUpdate | null>(null);

  const activeVideoEmbedId = activeVideo ? extractYouTubeVideoId(activeVideo.youtubeUrl) : null;

  return (
    <section id="news" className="pb-12 lg:pb-14 max-w-7xl mx-auto px-4 sm:px-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Official News Dispatches */}
        <div className="lg:col-span-6 space-y-5">
          <div>
            <p className="text-xs font-semibold tracking-wide text-[#0077B6]">
              Championship Desk
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#0B1320]">
              News &amp; Official Dispatches
            </h2>
          </div>

          {articles.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
              <Newspaper className="w-7 h-7 text-slate-300 mx-auto" />
              <p className="mt-2 text-sm text-slate-500">
                Official matchweek reports will appear here once published.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {articles.map((article) => (
                <article
                  key={article.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs hover:border-[#0096C7]/60 transition-colors"
                >
                  <div className="text-xs text-slate-500 flex items-center gap-2">
                    <span className="font-semibold text-[#0077B6]">{article.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>Week {article.week}</span>
                    <span aria-hidden="true">·</span>
                    <span>{article.publishedDate}</span>
                  </div>
                  <h3 className="mt-2 font-display text-lg font-bold text-[#0B1320]">
                    {article.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                    {article.summary}
                  </p>
                  <div className="mt-3 flex items-center justify-between text-xs">
                    <span className="text-slate-500">By {article.authorName}</span>
                    <button
                      type="button"
                      onClick={() => setActiveArticle(article)}
                      className="font-semibold text-[#0077B6] hover:text-[#0096C7] cursor-pointer"
                    >
                      Read Full Dispatch →
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        {/* Right: YouTube Updates & Weekly Reviews */}
        <div id="youtube" className="lg:col-span-6 space-y-5">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-xs font-semibold tracking-wide text-[#0077B6]">
                Broadcast &amp; Analysis
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#0B1320]">
                Weekly YouTube Reviews
              </h2>
            </div>

            {youtubeChannelUrl && (
              <a
                href={youtubeChannelUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0077B6] hover:text-[#0096C7] whitespace-nowrap shrink-0"
              >
                <Youtube className="w-4 h-4" />
                <span>Official Channel</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>

          {videos.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
              <Youtube className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="mt-2.5 text-sm font-semibold text-[#0B1320]">
                Weekly video recaps begin after Round 1
              </p>
              <p className="mt-1 text-xs text-slate-500 max-w-sm mx-auto">
                Weekly matchday reviews, rating breakdowns, and highlight reels published on YouTube will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {videos.map((video) => {
                const videoId = extractYouTubeVideoId(video.youtubeUrl);
                return (
                  <div
                    key={video.id}
                    className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <div className="text-xs text-slate-500 flex items-center gap-2">
                        <span className="font-semibold text-[#0077B6]">{video.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>Week {video.week}</span>
                        {video.duration && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono">{video.duration}</span>
                          </>
                        )}
                      </div>
                      <h3 className="mt-1.5 font-display text-base font-bold text-[#0B1320]">
                        {video.title}
                      </h3>
                      {video.summary && (
                        <p className="mt-1 text-xs text-slate-600 line-clamp-2">
                          {video.summary}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {videoId ? (
                        <button
                          type="button"
                          onClick={() => setActiveVideo(video)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-[#0B1320] text-white hover:bg-[#0096C7] transition-colors whitespace-nowrap cursor-pointer"
                        >
                          <Play className="w-3.5 h-3.5" />
                          <span>Watch</span>
                        </button>
                      ) : (
                        <a
                          href={video.youtubeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-[#0B1320] text-white hover:bg-[#0096C7] transition-colors whitespace-nowrap"
                        >
                          <span>Watch on YouTube</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Article Reader Modal */}
      {activeArticle && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setActiveArticle(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 sm:p-8 shadow-xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="text-xs text-slate-500 flex items-center gap-2">
                <span className="font-semibold text-[#0077B6]">{activeArticle.category}</span>
                <span aria-hidden="true">·</span>
                <span>Week {activeArticle.week}</span>
                <span aria-hidden="true">·</span>
                <span>{activeArticle.publishedDate}</span>
              </div>
              <button
                type="button"
                onClick={() => setActiveArticle(null)}
                aria-label="Close article"
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <h3 className="mt-3 font-display text-2xl font-bold text-[#0B1320]">
              {activeArticle.title}
            </h3>
            <p className="mt-1 text-xs text-slate-500">By {activeArticle.authorName}</p>
            <div className="mt-5 text-sm text-slate-700 leading-relaxed whitespace-pre-line">
              {activeArticle.body}
            </div>
          </div>
        </div>
      )}

      {/* YouTube Modal Player */}
      {activeVideo && activeVideoEmbedId && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setActiveVideo(null)}
        >
          <div
            className="bg-[#0B1320] text-white rounded-2xl max-w-3xl w-full overflow-hidden border border-slate-800 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 flex items-center justify-between border-b border-slate-800">
              <div className="min-w-0">
                <p className="text-xs text-[#38BDF8]">
                  Week {activeVideo.week} · {activeVideo.category}
                </p>
                <h3 className="font-display text-base font-bold truncate">
                  {activeVideo.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveVideo(null)}
                aria-label="Close video player"
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="aspect-video w-full bg-black">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${activeVideoEmbedId}?autoplay=1`}
                title={activeVideo.title}
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
