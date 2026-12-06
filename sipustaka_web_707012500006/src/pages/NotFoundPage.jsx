import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <section className="bg-white dark:bg-gray-900 rounded-xl max-w-screen-md mx-auto my-12 p-8 text-center border border-gray-100 dark:border-gray-800 shadow-xs">
      <h1 className="mb-4 text-7xl font-extrabold text-primary-600 dark:text-primary-500">
        404
      </h1>
      <p className="mb-4 text-2xl font-bold text-gray-900 dark:text-white">
        Halaman Tidak Ditemukan
      </p>
      <p className="mb-8 text-gray-500 dark:text-gray-400">
        Rute frontend yang Anda tuju tidak tersedia.
      </p>
      <Link
        to="/"
        className="inline-flex text-white bg-primary-700 hover:bg-primary-800 font-medium rounded-lg text-sm px-5 py-2.5"
      >
        Kembali ke Katalog
      </Link>
    </section>
  );
}