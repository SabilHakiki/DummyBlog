import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import DOMPurify from "dompurify";
import api from "../api";
import Avatar from "./avatar";
import ArticleReactions from "./ArticleReactions";
import BlogCard from "./BlogCard";
import CommentSection from "./CommentSection";
import { ArticleSkeleton } from "./Skeleton";
import { articleImageUrl } from "../utils/imageUrl";
import { useBlogBase } from "../utils/blogPath";
import { useMyReactions } from "../utils/useMyReactions";
import { useAuth } from "../hooks/useAuth";
import { getViewToken } from "../utils/viewToken";

function formatDate(iso) {
  return new Date(iso).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
}

function upsertMeta(selector, attributes) {
  let element = document.head.querySelector(selector);
  if (!element) {
    element = document.createElement(attributes.property ? "meta" : "meta");
    document.head.appendChild(element);
  }
  Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value));
  return element;
}

function BackLink({ to }) {
  return <Link to={to} className="inline-block mb-6 text-sm text-blue-600 hover:underline dark:text-blue-400">&larr; Kembali ke blog</Link>;
}

function FollowButton({ author }) {
  const { currentUser } = useAuth();
  const [following, setFollowing] = useState(false);
  const [count, setCount] = useState(author.followers_count ?? null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!currentUser || currentUser.id === author.id) return;
    let ignore = false;
    api
      .get(`/authors/${author.id}/follow`)
      .then((response) => {
        if (ignore) return;
        setFollowing(Boolean(response.data?.following));
        setCount(response.data?.followers_count ?? null);
      })
      .catch(() => {});
    return () => {
      ignore = true;
    };
  }, [author.id, currentUser]);

  if (!currentUser || currentUser.id === author.id) return null;

  async function toggle() {
    setBusy(true);
    try {
      const response = await api.post(`/authors/${author.id}/follow`);
      setFollowing(Boolean(response.data?.following));
      setCount(response.data?.followers_count ?? null);
    } catch {
      // diamkan; status tidak berubah
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={busy}
      aria-pressed={following}
      className={
        following
          ? "mt-3 rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50 dark:border-gray-600 dark:text-gray-200"
          : "mt-3 rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
      }
    >
      {following ? "Mengikuti" : "Ikuti penulis"}
      {count !== null ? ` · ${Number(count).toLocaleString("id-ID")}` : ""}
    </button>
  );
}

function ShareButtons({ article }) {
  const [copied, setCopied] = useState(false);
  const url = typeof window !== "undefined" ? window.location.href : "";
  const text = `${article.title} — DummyBlog`;

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = url;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function nativeShare() {
    if (navigator.share) {
      try {
        await navigator.share({ title: article.title, text, url });
      } catch {
        // pengguna membatalkan share
      }
    } else {
      copyLink();
    }
  }

  const encodedUrl = encodeURIComponent(url);
  const encodedText = encodeURIComponent(text);
  const buttonClass =
    "rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-700";

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Bagikan:</span>
      <button type="button" onClick={nativeShare} className={buttonClass}>
        Bagikan...
      </button>
      <button type="button" onClick={copyLink} className={buttonClass} aria-live="polite">
        {copied ? "Tautan tersalin" : "Salin tautan"}
      </button>
      <a
        className={buttonClass}
        href={`https://wa.me/?text=${encodedText}%20${encodedUrl}`}
        target="_blank"
        rel="noreferrer"
      >
        WhatsApp
      </a>
      <a
        className={buttonClass}
        href={`https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`}
        target="_blank"
        rel="noreferrer"
      >
        X
      </a>
      <a
        className={buttonClass}
        href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
        target="_blank"
        rel="noreferrer"
      >
        Facebook
      </a>
    </div>
  );
}

function BlogPost() {
  const { slug } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const blogBase = useBlogBase();
  const authorBase = blogBase.startsWith("/dashboard") ? "/dashboard/authors" : "/authors";
  const { liked, bookmarked, refresh: refreshReactions } = useMyReactions();

  const [article, setArticle] = useState(null);
  const [related, setRelated] = useState([]);
  const [toc, setToc] = useState([]);
  const [progress, setProgress] = useState(0);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState(null);
  const articleRef = useRef(null);
  const bodyRef = useRef(null);

  useEffect(() => {
    let ignore = false;
    async function fetchArticle() {
      setLoading(true);
      setNotFound(false);
      setError(null);
      setRelated([]);
      setToc([]);
      try {
        const response = await api.get(`/public/articles/${slug}`, { headers: { "X-View-Token": getViewToken() } });
        if (ignore) return;
        const data = response.data?.data ?? response.data;
        setArticle(data);
        // Slug lama dialihkan backend ke artikel yang sama; rapikan URL.
        if (data.slug && data.slug !== slug && !/^\d+$/.test(slug)) {
          navigate(`${blogBase}/${data.slug}${location.hash ?? ""}`, { replace: true });
        }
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
    // blogBase stabil per pintu masuk; slug adalah pemicu utama
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  useEffect(() => {
    if (!article?.slug) return;
    let ignore = false;
    api
      .get(`/public/articles/${article.slug}/related`)
      .then((response) => {
        if (!ignore) setRelated(response.data?.data ?? response.data ?? []);
      })
      .catch(() => {});
    return () => {
      ignore = true;
    };
  }, [article?.slug]);

  useEffect(() => {
    if (!article) return;
    const previousTitle = document.title;
    document.title = `${article.title} | DummyBlog`;

    const description = article.excerpt || "";
    if (description) {
      upsertMeta('meta[name="description"]', { name: "description", content: description });
      upsertMeta('meta[property="og:description"]', { property: "og:description", content: description });
      upsertMeta('meta[property="og:title"]', { property: "og:title", content: article.title });
      upsertMeta('meta[property="og:type"]', { property: "og:type", content: "article" });
    }

    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.setAttribute("rel", "canonical");
      document.head.appendChild(canonical);
    }
    const canonicalUrl = `${window.location.origin}${blogBase}/${article.slug}`;
    canonical.setAttribute("href", canonicalUrl);
    upsertMeta('meta[property="og:url"]', { property: "og:url", content: canonicalUrl });

    return () => {
      document.title = previousTitle;
      canonical.remove();
    };
  }, [article, blogBase]);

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

  // Bangun daftar isi dari heading di dalam isi artikel.
  useEffect(() => {
    if (!article || !bodyRef.current) return;
    const headings = bodyRef.current.querySelectorAll("h2, h3");
    const items = Array.from(headings).map((heading, index) => {
      const id = heading.id || `heading-${index + 1}`;
      heading.id = id;
      return { id, text: heading.textContent.trim(), level: heading.tagName.toLowerCase() };
    }).filter((item) => item.text);
    setToc(items);
  }, [article, cleanBody]);

  // Progress membaca.
  useEffect(() => {
    if (!article) return;
    function onScroll() {
      const element = articleRef.current;
      if (!element) return;
      const rect = element.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      const value = total > 0 ? Math.min(100, Math.max(0, (-rect.top / total) * 100)) : 0;
      setProgress(value);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", onScroll);
    };
  }, [article]);

  if (loading) return <ArticleSkeleton />;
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
  const wasUpdated =
    article.updated_at &&
    article.created_at &&
    new Date(article.updated_at).getTime() - new Date(article.created_at).getTime() > 60000;

  return (
    <div className="mx-auto max-w-4xl p-6">
      <div
        aria-hidden="true"
        className="fixed inset-x-0 top-0 z-50 h-1 bg-blue-600 transition-[width] duration-75"
        style={{ width: `${progress}%` }}
      />
      <div className="rounded-lg bg-white p-6 shadow-md dark:bg-gray-800">
        <article ref={articleRef} className="max-w-3xl mx-auto">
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
            {wasUpdated && (
              <>
                <span aria-hidden="true">&middot;</span>
                <span>Diperbarui {formatDate(article.updated_at)}</span>
              </>
            )}
            <span aria-hidden="true">&middot;</span>
            <span>{minutes} menit baca</span>
            <span aria-hidden="true">&middot;</span>
            <span title="Jumlah dibaca">{Number(article.views_count ?? 0).toLocaleString("id-ID")} dibaca</span>
          </div>

          {article.tags?.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {article.tags.map((tag) => (
                <Link
                  key={tag.id}
                  to={`${blogBase}?tag=${tag.slug}`}
                  className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300"
                >
                  #{tag.name}
                </Link>
              ))}
            </div>
          )}

          {cover && (
            <img
              src={cover}
              alt={article.image_alt || article.title}
              className="object-cover w-full mt-8 rounded-lg aspect-video"
            />
          )}

          {toc.length >= 2 && (
            <nav
              aria-label="Daftar isi"
              className="mt-8 rounded-lg border border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-900/40"
            >
              <p className="text-sm font-semibold text-gray-900 dark:text-white">Daftar isi</p>
              <ul className="mt-2 space-y-1 text-sm">
                {toc.map((item) => (
                  <li key={item.id} className={item.level === "h3" ? "pl-4" : ""}>
                    <a
                      href={`#${item.id}`}
                      onClick={(event) => {
                        event.preventDefault();
                        document.getElementById(item.id)?.scrollIntoView({ behavior: "smooth" });
                      }}
                      className="text-blue-600 hover:underline dark:text-blue-400"
                    >
                      {item.text}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          )}

          <div ref={bodyRef} className="mt-8 prose dark:prose-invert max-w-none" dangerouslySetInnerHTML={{ __html: cleanBody }} />

          <ArticleReactions
            key={`${article.id}-${liked.includes(article.id)}-${bookmarked.includes(article.id)}`}
            postId={article.id}
            liked={liked.includes(article.id)}
            bookmarked={bookmarked.includes(article.id)}
            likesCount={article.likes_count ?? 0}
            bookmarksCount={article.bookmarks_count ?? 0}
            onChanged={refreshReactions}
          />

          <div className="mt-6">
            <ShareButtons article={article} />
          </div>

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
                  <FollowButton author={author} />
                </div>
              </div>
            </div>
          )}

          {related.length > 0 && (
            <section className="mt-10" aria-label="Artikel terkait">
              <h2 className="mb-4 text-xl font-bold text-gray-900 dark:text-white">Artikel terkait</h2>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {related.map((item) => (
                  <BlogCard
                    key={item.id}
                    article={item}
                    liked={liked.includes(item.id)}
                    bookmarked={bookmarked.includes(item.id)}
                  />
                ))}
              </div>
            </section>
          )}

          <CommentSection key={article.id} postSlug={article.slug ?? slug} articleAuthorId={article.author?.id} />
        </article>
      </div>
    </div>
  );
}

export default BlogPost;
