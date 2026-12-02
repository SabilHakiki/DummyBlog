import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import DOMPurify from "dompurify";
import api from "../api";
import Avatar from "./avatar";
import ArticleReactions from "./ArticleReactions";
import CommentSection from "./CommentSection";
import { articleImageUrl } from "../utils/imageUrl";
import { useBlogBase } from "../utils/blogPath";
import { useMyReactions } from "../utils/useMyReactions";
import { getViewToken } from "../utils/viewToken";

function formatDate(iso) {
  return new Date(iso).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
}

function BackLink({ to }) {
  return <Link to={to} className="inline-block mb-6 text-sm text-blue-600 hover:underline dark:text-blue-400">&larr; Kembali ke blog</Link>;
}

function BlogPost() {
  const { slug } = useParams();
  const location = useLocation();
  const blogBase = useBlogBase();
  const authorBase = blogBase.startsWith("/dashboard") ? "/dashboard/authors" : "/authors";
  const { liked, bookmarked, refresh: refreshReactions } = useMyReactions();

  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let ignore = false;
    async function fetchArticle() {
      setLoading(true);
      setNotFound(false);
      setError(null);
      try {
        const response = await api.get(`/public/articles/${slug}`, { headers: { "X-View-Token": getViewToken() } });
        if (!ignore) setArticle(response.data?.data ?? response.data);
      } catch (err) {
        if (ignore) return;
        if (err.response?.status === 404) setNotFound(true);
        else setError("Gagal memuat artikel");
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    fetchArticle();
    return () => { ignore = true; };
  }, [slug]);

  useEffect(() => {
    if (!article) return;
    const previousTitle = document.title;
    document.title = article.title;
    return () => { document.title = previousTitle; };
  }, [article]);

  useEffect(() => {
    if (!article || location.hash !== "#comments") return;
    const target = document.getElementById("comments");
    if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [article, location.hash]);

  const { cleanBody, minutes } = useMemo(() => {
    if (!article) return { cleanBody: "", minutes: 0 };
    const text = DOMPurify.sanitize(article.body ?? "", { ALLOWED_TAGS: [] }).trim();
    const words = text ? text.split(/\s+/).length : 0;
    return { cleanBody: DOMPurify.sanitize(article.body ?? ""), minutes: Math.max(1, Math.round(words / 200)) };
  }, [article]);

  if (loading) return <p className="py-16 text-center text-gray-500">Memuat artikel...</p>;
  if (notFound || error) {
    return (
      <div className="max-w-3xl py-16 mx-auto text-center">
        <h1 className="mb-2 text-2xl font-bold text-gray-900 dark:text-white">{notFound ? "Artikel tidak ditemukan" : "Terjadi kesalahan"}</h1>
        <p className="mb-6 text-gray-600 dark:text-gray-400">{notFound ? "Artikel ini tidak ada, atau belum dipublikasikan." : error}</p>
        <BackLink to={blogBase} />
      </div>
    );
  }

  const cover = articleImageUrl(article.image);
  const author = article.author;

  return (
    <div className="mx-auto max-w-4xl p-6">
      <div className="rounded-lg bg-white p-6 shadow-md dark:bg-gray-800">
        <article className="max-w-3xl mx-auto">
          <BackLink to={blogBase} />

          {article.category && (
            <div className="mb-4">
              <Link to={`${blogBase}?category=${article.category.slug}`} className="px-2 py-1 text-xs font-medium text-blue-700 bg-blue-100 rounded hover:bg-blue-200 dark:text-blue-300 dark:bg-blue-900 dark:hover:bg-blue-800">
                {article.category.name}
              </Link>
            </div>
          )}

          <h1 className="text-3xl font-bold leading-tight text-gray-900 sm:text-4xl dark:text-white">{article.title}</h1>

          <div className="flex items-center gap-3 mt-4 text-sm text-gray-500 dark:text-gray-400 flex-wrap">
            <Avatar name={author?.name} avatar={author?.avatar} size="sm" />
            {author?.username ? (
              <Link to={`${authorBase}/${author.username}`} className="font-medium text-gray-700 hover:underline dark:text-gray-200">{author?.name}</Link>
            ) : (
              <span className="font-medium text-gray-700 dark:text-gray-200">{author?.name}</span>
            )}
            <span aria-hidden="true">&middot;</span>
            <time dateTime={article.created_at}>{formatDate(article.created_at)}</time>
            <span aria-hidden="true">&middot;</span>
            <span>{minutes} menit baca</span>
            <span aria-hidden="true">&middot;</span>
            <span title="Jumlah dibaca">{Number(article.views_count ?? 0).toLocaleString("id-ID")} dibaca</span>
          </div>

          {cover && <img src={cover} alt={article.title} className="object-cover w-full mt-8 rounded-lg aspect-video" />}

          <div className="mt-8 prose dark:prose-invert max-w-none" dangerouslySetInnerHTML={{ __html: cleanBody }} />

          <ArticleReactions
            key={`${article.id}-${liked.includes(article.id)}-${bookmarked.includes(article.id)}`}
            postId={article.id}
            liked={liked.includes(article.id)}
            bookmarked={bookmarked.includes(article.id)}
            likesCount={article.likes_count ?? 0}
            bookmarksCount={article.bookmarks_count ?? 0}
            onChanged={refreshReactions}
          />

          {author && (
            <div className="mt-8 p-4 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/40">
              <div className="flex items-start gap-3">
                <Avatar name={author.name} avatar={author.avatar} size="md" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-gray-500 dark:text-gray-400">Ditulis oleh</p>
                  {author.username ? (
                    <Link to={`${authorBase}/${author.username}`} className="font-semibold text-gray-900 hover:underline dark:text-white">{author.name}</Link>
                  ) : (
                    <p className="font-semibold text-gray-900 dark:text-white">{author.name}</p>
                  )}
                  {author.headline && <p className="text-sm text-gray-600 dark:text-gray-300">{author.headline}</p>}
                  {author.bio && <p className="mt-1 text-sm text-gray-600 dark:text-gray-300 line-clamp-2">{author.bio}</p>}
                </div>
              </div>
            </div>
          )}

          <CommentSection key={article.id} postSlug={article.slug ?? slug} articleAuthorId={article.author?.id} />
        </article>
      </div>
    </div>
  );
}

export default BlogPost;
