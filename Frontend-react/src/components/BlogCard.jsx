import { Link } from "react-router-dom";
import Avatar from "./avatar";
import { articleImageUrl } from "../utils/imageUrl";
import { useBlogBase } from "../utils/blogPath";

function formatDate(iso) {
  return new Date(iso).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
}

function BlogCard({ article, liked = false, bookmarked = false }) {
  const cover = articleImageUrl(article.image);
  const blogBase = useBlogBase();
  const authorBase = blogBase.startsWith("/dashboard") ? "/dashboard/authors" : "/authors";
  const slug = article.slug ?? article.id;

  return (
    <article className="flex flex-col overflow-hidden bg-white border border-gray-200 rounded-lg shadow-sm dark:bg-gray-800 dark:border-gray-700">
      <Link to={`${blogBase}/${slug}`} className="block bg-gray-200 aspect-video dark:bg-gray-700">
        {cover ? (
          <img src={cover} alt={article.image_alt || article.title} loading="lazy" className="h-50 w-full object-cover" />
        ) : (
          <span className="flex h-full items-center justify-center text-xs font-medium tracking-wide text-gray-500 uppercase dark:text-gray-400">
            Tanpa gambar
          </span>
        )}
      </Link>

      <div className="flex flex-col flex-1 p-5">
        {article.category && (
          <span className="self-start px-2 py-1 mb-3 text-xs font-medium text-blue-700 bg-blue-100 rounded dark:text-blue-300 dark:bg-blue-900">{article.category.name}</span>
        )}

        {article.tags?.length > 0 && (
          <div className="mb-3 flex flex-wrap gap-1.5">
            {article.tags.map((tag) => (
              <Link
                key={tag.id}
                to={`${blogBase}?tag=${tag.slug}`}
                className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300"
              >
                #{tag.name}
              </Link>
            ))}
          </div>
        )}

        <h2 className="mb-2 text-xl font-bold leading-snug text-gray-900 dark:text-white">
          <Link to={`${blogBase}/${slug}`} className="hover:underline">{article.title}</Link>
        </h2>

        <p className="mb-4 text-sm text-gray-600 dark:text-gray-300 line-clamp-3">{article.excerpt}</p>

        <div className="flex items-center gap-2 mt-auto text-sm text-gray-500 dark:text-gray-400">
          <Avatar name={article.author?.name} avatar={article.author?.avatar} size="sm" />
          {article.author?.username ? (
            <Link to={`${authorBase}/${article.author.username}`} className="hover:underline">{article.author?.name}</Link>
          ) : (
            <span>{article.author?.name}</span>
          )}
          <span aria-hidden="true">&middot;</span>
          <time dateTime={article.created_at}>{formatDate(article.created_at)}</time>
        </div>

        <div className="flex items-center gap-3 mt-3 text-xs text-gray-500 dark:text-gray-400">
          <span title="Jumlah dibaca">{Number(article.views_count ?? 0).toLocaleString("id-ID")} dibaca</span>
          <span className={liked ? "text-red-600 dark:text-red-400" : ""}>{liked ? "?" : "?"} {article.likes_count ?? 0} suka</span>
          <span className={bookmarked ? "text-blue-600 dark:text-blue-400" : ""}>{bookmarked ? "?" : "?"} {article.bookmarks_count ?? 0} simpan</span>
        </div>
      </div>
    </article>
  );
}

export default BlogCard;
