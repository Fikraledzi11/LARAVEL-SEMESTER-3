import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiRequest, getBookCoverUrl } from "../api/client";
import { useAuth } from "../auth/AuthContext";

export default function BookDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useAuth();

  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [borrowing, setBorrowing] = useState(false);
  const [tanggalPinjam, setTanggalPinjam] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadBook() {
      try {
        const res = await apiRequest(`/books/${id}`);
        setBook(res?.data ?? res);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadBook();
  }, [id]);

  async function handleDelete() {
    const confirmed = window.confirm(
      "Hapus buku ini beserta gambar sampulnya? Tindakan ini tidak dapat dibatalkan."
    );
    if (!confirmed) return;

    setError("");
    setDeleting(true);
    try {
      await apiRequest(`/books/${id}`, { method: "DELETE" });
      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setDeleting(false);
    }
  }

  async function handleBorrow(event) {
    event.preventDefault();
    setError("");
    setBorrowing(true);

    try {
      await apiRequest("/loans", {
        method: "POST",
        body: JSON.stringify({
          book_id: Number(id),
          tanggal_pinjam: tanggalPinjam,
        }),
      });
      navigate("/loans", {
        state: { message: `Buku "${book.judul}" berhasil dipinjam.` },
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setBorrowing(false);
    }
  }

  if (loading) {
    return (
      <div className="py-16 text-center">
        <div className="inline-block w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
        <p className="mt-4 text-gray-500 dark:text-gray-400">Memuat detail buku...</p>
      </div>
    );
  }

  if (!book) {
    return (
      <div className="max-w-2xl mx-auto my-12 p-8 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 text-center">
        <div className="p-4 mb-4 text-sm text-red-800 rounded-lg bg-red-50 dark:bg-gray-900 dark:text-red-400">
          {error || "Data buku tidak ditemukan."}
        </div>
        <Link
          to="/"
          className="inline-flex items-center text-primary-600 dark:text-primary-400 hover:underline font-medium"
        >
          ← Kembali ke Katalog Buku
        </Link>
      </div>
    );
  }

  return (
    <main className="p-6 sm:p-8 bg-white dark:bg-gray-900 rounded-2xl shadow-xs border border-gray-100 dark:border-gray-800 max-w-4xl mx-auto">
      <div className="mb-6">
        <Link
          to="/"
          className="inline-flex items-center text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-primary-600"
        >
          ← Kembali ke Katalog Buku
        </Link>
      </div>

      {error && (
        <div className="p-4 mb-6 text-sm text-red-800 rounded-lg bg-red-50 dark:bg-gray-800 dark:text-red-400 border border-red-200">
          <span className="font-medium">Error:</span> {error}
        </div>
      )}

      <div className="grid gap-8 md:grid-cols-3">
        <div className="md:col-span-1">
          {book.cover || book.cover_url ? (
            <img
              src={getBookCoverUrl(book.id)}
              alt={book.judul}
              className="w-full rounded-xl border border-gray-200 dark:border-gray-700 object-cover"
            />
          ) : (
            <div className="h-64 rounded-xl border border-dashed border-gray-300 dark:border-gray-700 flex items-center justify-center text-sm text-gray-400">
              Tidak ada sampul
            </div>
          )}
        </div>

        <div className="md:col-span-2 space-y-5">
          <div>
            <span className="bg-primary-100 text-primary-800 text-xs font-medium px-2.5 py-0.5 rounded-sm dark:bg-primary-900/60 dark:text-primary-300">
              Stok Tersedia: {book.stok}
            </span>
            <h1 className="mt-3 text-3xl font-extrabold text-gray-900 dark:text-white">
              {book.judul}
            </h1>
          </div>

          <dl className="grid grid-cols-2 gap-4 text-sm border-y border-gray-100 dark:border-gray-800 py-4">
            <div>
              <dt className="text-gray-500 dark:text-gray-400">Penulis</dt>
              <dd className="font-semibold text-gray-900 dark:text-white">{book.penulis}</dd>
            </div>
            <div>
              <dt className="text-gray-500 dark:text-gray-400">Penerbit</dt>
              <dd className="font-semibold text-gray-900 dark:text-white">{book.penerbit}</dd>
            </div>
            <div>
              <dt className="text-gray-500 dark:text-gray-400">Tahun Terbit</dt>
              <dd className="font-semibold text-gray-900 dark:text-white">{book.tahun_terbit}</dd>
            </div>
            <div>
              <dt className="text-gray-500 dark:text-gray-400">ID Buku</dt>
              <dd className="font-semibold text-gray-900 dark:text-white">#{book.id}</dd>
            </div>
          </dl>

          {token && (
            <>
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  to={`/books/${id}/edit`}
                  className="inline-flex items-center text-gray-900 bg-white border border-gray-300 hover:bg-gray-100 font-medium rounded-lg text-sm px-4 py-2 dark:bg-gray-800 dark:text-white dark:border-gray-600 dark:hover:bg-gray-700"
                >
                  Edit Buku
                </Link>
                <button
                  onClick={handleDelete}
                  disabled={deleting}
                  className="inline-flex items-center text-white bg-red-600 hover:bg-red-700 font-medium rounded-lg text-sm px-4 py-2 cursor-pointer disabled:opacity-50"
                >
                  {deleting ? "Menghapus..." : "Hapus Buku"}
                </button>
              </div>

              <form
                onSubmit={handleBorrow}
                className="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 space-y-3"
              >
                <h2 className="text-sm font-semibold text-gray-900 dark:text-white">
                  Pinjam Buku Ini
                </h2>
                <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
                  <div className="flex-1">
                    <label
                      htmlFor="tanggal_pinjam"
                      className="block mb-1 text-xs font-medium text-gray-600 dark:text-gray-300"
                    >
                      Tanggal Pinjam
                    </label>
                    <input
                      type="date"
                      id="tanggal_pinjam"
                      value={tanggalPinjam}
                      onChange={(e) => setTanggalPinjam(e.target.value)}
                      className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg block w-full p-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                      required
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={borrowing || Number(book.stok) <= 0}
                    className="text-white bg-primary-700 hover:bg-primary-800 font-medium rounded-lg text-sm px-5 py-2.5 cursor-pointer disabled:opacity-50"
                  >
                    {borrowing
                      ? "Memproses..."
                      : Number(book.stok) <= 0
                      ? "Stok Habis"
                      : "Pinjam Buku"}
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </main>
  );
}