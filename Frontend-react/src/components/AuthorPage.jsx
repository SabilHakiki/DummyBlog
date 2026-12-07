import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../api";
import Avatar from "./avatar";
import BlogCard from "./BlogCard";
import { useMyReactions } from "../utils/useMyReactions";
import { useBlogBase } from "../utils/blogPath";

function AuthorPage() {
  const { username } = useParams();
  const blogBase = useBlogBase();
  const { liked, bookmarked } = useMyReactions();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let ignore = false;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const res = await api.get(`/public/authors/${username}`);
        if (!ignore) setData(res.data);
      } catch (err) {
        if (!ignore)
          setError(
            err.response?.status === 404
              ? "Penulis tidak ditemukan"
              : "Gagal memuat profil penulis",
          );
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    load();
    return () => {
      ignore = true;
    };
  }, [username]);

  if (loading)
    return <p className="py-16 text-center text-gray-500">Memuat profil...</p>;
  if (error)
    return (
      <p className="py-16 text-center text-red-600 dark:text-red-400">
        {error}
      </p>
    );
  if (!data) return null;

  const { author, articles } = data;
  const items = articles?.data ?? [];
  const social = [
    author.website && { label: "Website", href: author.website },
    author.github && {
      label: "GitHub",
      href: author.github.startsWith("http")
        ? author.github
        : `https://github.com/${author.github.replace(/^@/, "")}`,
    },
    author.twitter && {
      label: "Twitter/X",
      href: author.twitter.startsWith("http")
        ? author.twitter
        : `https://x.com/${author.twitter.replace(/^@/, "")}`,
    },
    author.linkedin && {
      label: "LinkedIn",
      href: author.linkedin.startsWith("http")
        ? author.linkedin
        : `https://linkedin.com/in/${author.linkedin}`,
    },
  ].filter(Boolean);

  return (
    <div className="p-4 sm:p-6 max-w-6xl mx-auto">
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6 mb-8">
        <div className="flex flex-col sm:flex-row gap-4 items-start">
          <Avatar name={author.name} avatar={author.avatar} size="lg" />
          <div className="flex-1 min-w-0">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              {author.name}
            </h1>
            <p className="text-gray-500 dark:text-gray-400">
              @{author.username}
              {author.headline ? ` ? ${author.headline}` : ""}
            </p>
            {author.bio && (
              <p className="mt-2 text-gray-700 dark:text-gray-300 whitespace-pre-line">
                {author.bio}
              </p>
            )}
            <div className="mt-3 flex flex-wrap gap-3 text-sm text-gray-500 dark:text-gray-400">
              {author.location && <span>?? {author.location}</span>}
              <span>{author.published_posts_count ?? 0} artikel</span>
              <span>
                {Number(author.total_views ?? 0).toLocaleString("id-ID")} dibaca
              </span>
              <span>
                {Number(author.total_likes ?? 0).toLocaleString("id-ID")} suka
              </span>
            </div>
            {social.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {social.map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noreferrer"
                    className="text-sm text-blue-600 hover:underline dark:text-blue-400"
                  >
                    {s.label}
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
        Artikel oleh {author.name}
      </h2>
      {items.length === 0 ? (
        <p className="py-10 text-center text-gray-500">
          Belum ada artikel publik.
        </p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((article) => (
            <BlogCard
              key={article.id}
              article={article}
              liked={liked.includes(article.id)}
              bookmarked={bookmarked.includes(article.id)}
            />
          ))}
        </div>
      )}
      <div className="mt-6">
        <Link
          to={blogBase}
          className="text-sm text-blue-600 hover:underline dark:text-blue-400"
        >
          &larr; Kembali ke blog
        </Link>
      </div>
    </div>
  );
}

export default AuthorPage;
