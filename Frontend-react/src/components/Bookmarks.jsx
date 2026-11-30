import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import { articleImageUrl } from "../utils/imageUrl";

function Bookmarks() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let ignore = false;

    async function load() {
      try {
        const { data } = await api.get("/bookmarks");
        if (!ignore) {
          setArticles(data.data ?? []);
        }
      } catch {
        if (!ignore) {
          setError("Gagal memuat artikel tersimpan");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    load();
    return () => {
      ignore = true;
    };
  }, []);

  return (
    <div className="p-4 sm:p-6">
      <h1 className="mb-2 text-2xl font-bold text-gray-900 dark:text-white">
        Bookmark Saya
      </h1>
      <p className="mb-6 text-sm text-gray-600 dark:text-gray-400">
        Artikel yang kamu simpan untuk dibaca lagi.
      </p>

      {loading ? (
        <p className="py-16 text-center text-gray-500">Memuat...</p>
      ) : error ? (
        <p className="py-16 text-center text-red-600 dark:text-red-400">{error}</p>
      ) : articles.length === 0 ? (
        <p className="py-16 text-center text-gray-500">
          Belum ada artikel yang disimpan.
        </p>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {articles.map((article) => {
            const image = articleImageUrl(article.image);

            return (
              <article
                key={article.id}
                className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800"
              >
                {image && (
                  <img
                    src={image}
                    alt={article.title}
                    className="h-40 w-full object-cover"
                  />
                )}

                <div className="p-5">
                  <span className="rounded bg-blue-100 px-2 py-1 text-xs font-medium text-blue-800 dark:bg-blue-900 dark:text-blue-300">
                    {article.category?.name || "Uncategorized"}
                  </span>

                  <h2 className="mt-3 line-clamp-2 text-lg font-bold text-gray-900 dark:text-white">
                    <Link
                      to={`/dashboard/blog/${article.slug ?? article.id}`}
                      className="hover:underline"
                    >
                      {article.title}
                    </Link>
                  </h2>

                  <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                    {article.author?.name} &middot; {article.likes_count ?? 0} suka
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default Bookmarks;
