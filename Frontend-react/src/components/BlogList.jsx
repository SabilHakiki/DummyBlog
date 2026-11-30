import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../api";
import BlogCard from "./BlogCard";
import { useMyReactions } from "../utils/useMyReactions";

function BlogList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { liked, bookmarked } = useMyReactions();

  // Filter disimpan di URL, jadi bisa dibagikan dan tombol Back berfungsi
  const category = searchParams.get("category") ?? "";
  const search = searchParams.get("search") ?? "";
  const page = Number(searchParams.get("page")) || 1;

  const [searchText, setSearchText] = useState(search);
  const [categories, setCategories] = useState([]);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchCategories() {
      try {
        const response = await api.get("/public/categories");
        setCategories(response.data);
      } catch {
        // tanpa daftar kategori, artikel tetap bisa dibaca
      }
    }

    fetchCategories();
  }, []);

  useEffect(() => {
    let ignore = false;

    async function fetchArticles() {
      setLoading(true);
      setError(null);

      try {
        const response = await api.get("/public/articles", {
          params: { category, search, page },
        });

        if (!ignore) {
          setResult(response.data);
        }
      } catch (error) {
        if (!ignore) {
          setError(error.response?.data?.message || "Gagal memuat artikel");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    fetchArticles();

    // Kalau filter berubah sebelum jawaban datang, abaikan jawaban yang lama
    return () => {
      ignore = true;
    };
  }, [category, search, page]);

  function updateParams(changes) {
    const next = new URLSearchParams(searchParams);

    Object.entries(changes).forEach(([key, value]) => {
      if (value) {
        next.set(key, value);
      } else {
        next.delete(key);
      }
    });

    setSearchParams(next);
  }

  function handleSearch(e) {
    e.preventDefault();
    updateParams({ search: searchText.trim(), page: null });
  }

  function handleCategory(slug) {
    updateParams({ category: slug, page: null });
  }

  function goToPage(newPage) {
    updateParams({ page: newPage > 1 ? newPage : null });
    // Yang scroll sekarang adalah area konten, bukan body
    const main = document.getElementById("main-content");
    if (main) {
      main.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  const articles = result?.data ?? [];

  const chipBase = "px-3 py-1 text-sm font-medium rounded-full";
  const chipActive = "bg-blue-600 text-white";
  const chipIdle =
    "bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700";

  return (
    <div className="p-4 sm:p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Blog
        </h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">
          Artikel seputar desain web, UI/UX, server, machine learning, CSS, dan
          pengembangan web.
        </p>
      </div>

      <form onSubmit={handleSearch} className="flex gap-2 mb-4">
        <input
          type="search"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          placeholder="Cari judul artikel..."
          className="flex-1 px-3 py-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-gray-50 focus:border-blue-500 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
        />
        <button
          type="submit"
          className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700"
        >
          Cari
        </button>
      </form>

      <div className="flex flex-wrap gap-2 mb-8">
        <button
          onClick={() => handleCategory("")}
          aria-pressed={category === ""}
          className={`${chipBase} ${category === "" ? chipActive : chipIdle}`}
        >
          Semua
        </button>

        {categories.map((item) => (
          <button
            key={item.id}
            onClick={() => handleCategory(item.slug)}
            aria-pressed={category === item.slug}
            className={`${chipBase} ${category === item.slug ? chipActive : chipIdle}`}
          >
            {item.name} ({item.posts_count})
          </button>
        ))}
      </div>

      {loading ? (
        <p className="py-16 text-center text-gray-500">Memuat artikel...</p>
      ) : error ? (
        <p className="py-16 text-center text-red-600 dark:text-red-400">
          {error}
        </p>
      ) : articles.length === 0 ? (
        <p className="py-16 text-center text-gray-500">
          Tidak ada artikel yang cocok.
        </p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((article) => (
            <BlogCard
              key={article.id}
              article={article}
              liked={liked.includes(article.id)}
              bookmarked={bookmarked.includes(article.id)}
            />
          ))}
        </div>
      )}

      {result && result.last_page > 1 && (
        <div className="flex items-center justify-between mt-10">
          <button
            onClick={() => goToPage(page - 1)}
            disabled={page <= 1}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed dark:bg-gray-800 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-700"
          >
            Sebelumnya
          </button>

          <span className="text-sm text-gray-600 dark:text-gray-400">
            Halaman {result.current_page} dari {result.last_page}
          </span>

          <button
            onClick={() => goToPage(page + 1)}
            disabled={page >= result.last_page}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed dark:bg-gray-800 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-700"
          >
            Berikutnya
          </button>
        </div>
      )}
    </div>
  );
}

export default BlogList;
