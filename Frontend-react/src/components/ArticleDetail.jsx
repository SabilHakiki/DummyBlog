import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api";
import DOMPurify from "dompurify";
import { articleImageUrl } from "../utils/imageUrl";

function ArticleDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchArticles() {
      try {
        const response = await api.get(`/articles/${id}`);

        setArticle(response.data?.data ?? response.data);
      } catch (error) {
        setError(error.response?.data?.message || "gagal mengambil artikel");
      } finally {
        setLoading(false);
      }
    }
    fetchArticles();
  }, [id]);

  if (loading) {
    return (
      <div className="p-6">
        <p>Loading article...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <p className="rounded-lg bg-red-100 p-4 text-red-700">{error}</p>
      </div>
    );
  }

  if (!article) {
    return (
      <div className="p-6">
        <p>Article Tidak Ditemukan</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl p-6">
      <div className="rounded-lg bg-white p-6 shadow-md dark:bg-gray-800">
        <button
          type="button"
          onClick={() => navigate("/all-articles")}
          className="mb-6 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-700"
        >
          Back
        </button>

        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          {article.title}
        </h1>

        <div className="mt-3 flex flex-wrap gap-3 text-sm text-gray-700 dark:text-gray-400">
          <span>{article.author?.name}</span>
          <span>•</span>
          <span>{article.category?.name}</span>
          <span>•</span>
          <span>
            {article.status === "published" ? (
              <span className="rounded bg-blue-100 px-2.5 py-1 text-xs font-medium text-blue-800">
                Published
              </span>
            ) : (
              <span className="rounded bg-yellow-100 px-2.5 py-1 text-xs font-medium text-yellow-800">
                Draft
              </span>
            )}
          </span>
        </div>

        {article.image && (
          <img
            src={articleImageUrl(article.image)}
            alt={article.title}
            className="mt-6 max-h-125 w-full rounded-lg object-cover "
          />
        )}

        <div className="mt-8">
          <div
            className="max-w-none dark:text-white"
            dangerouslySetInnerHTML={{
              __html: DOMPurify.sanitize(article.body),
            }}
          ></div>
        </div>
      </div>
    </div>
  );
}

export default ArticleDetail;
