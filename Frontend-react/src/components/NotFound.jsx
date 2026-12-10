import { Link } from "react-router-dom";

function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-24 text-center">
      <p className="text-sm font-semibold tracking-wide text-blue-600 uppercase dark:text-blue-400">
        404
      </p>
      <h1 className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">
        Halaman tidak ditemukan
      </h1>
      <p className="mt-3 text-gray-600 dark:text-gray-400">
        Alamat yang kamu buka tidak ada, sudah dipindahkan, atau belum
        diterbitkan.
      </p>
      <Link
        to="/blog"
        className="mt-6 inline-block rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
      >
        Kembali ke blog
      </Link>
    </div>
  );
}

export default NotFound;
