export function BlogCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800"
    >
      <div className="aspect-video animate-pulse bg-gray-200 dark:bg-gray-700" />
      <div className="space-y-3 p-5">
        <div className="h-4 w-20 animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
        <div className="h-6 w-full animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
        <div className="h-4 w-3/4 animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
        <div className="h-4 w-1/2 animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
      </div>
    </div>
  );
}

export function BlogListSkeleton() {
  return (
    <div aria-busy="true" aria-label="Memuat artikel" className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <BlogCardSkeleton key={index} />
      ))}
    </div>
  );
}

export function ArticleSkeleton() {
  return (
    <div aria-busy="true" aria-label="Memuat artikel" className="mx-auto max-w-4xl p-6">
      <div className="rounded-lg bg-white p-6 shadow-md dark:bg-gray-800">
        <div className="mx-auto max-w-3xl">
          <div className="h-8 w-2/3 animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
          <div className="mt-4 h-4 w-1/2 animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
          <div className="mt-8 aspect-video animate-pulse rounded-lg bg-gray-200 dark:bg-gray-700" />
          <div className="mt-8 space-y-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="h-4 animate-pulse rounded bg-gray-200 dark:bg-gray-700"
                style={{ width: `${92 - index * 7}%` }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function LinesSkeleton({ lines = 3 }) {
  return (
    <div aria-busy="true" aria-label="Memuat" className="space-y-3">
      {Array.from({ length: lines }).map((_, index) => (
        <div
          key={index}
          className="h-4 animate-pulse rounded bg-gray-200 dark:bg-gray-700"
          style={{ width: `${85 - index * 12}%` }}
        />
      ))}
    </div>
  );
}
