import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { apiRequest } from "../api/client";

export default function LoansPage() {
  const location = useLocation();
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(location.state?.message || "");
  const [busyId, setBusyId] = useState(null);

  async function loadLoans() {
    try {
      const res = await apiRequest("/loans");
      setLoans(Array.isArray(res) ? res : res?.data ?? []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadLoans();
  }, []);

  async function handleReturn(loanId) {
    setError("");
    setNotice("");
    setBusyId(loanId);

    const today = new Date().toISOString().slice(0, 10);
    try {
      await apiRequest(`/loans/${loanId}`, {
        method: "PATCH",
        body: JSON.stringify({
          status: "Dikembalikan",
          tanggal_kembali: today,
        }),
      });
      setNotice("Status peminjaman berhasil diubah menjadi Dikembalikan.");
      await loadLoans();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(loanId) {
    const confirmed = window.confirm("Hapus data peminjaman ini?");
    if (!confirmed) return;

    setError("");
    setNotice("");
    setBusyId(loanId);

    try {
      await apiRequest(`/loans/${loanId}`, { method: "DELETE" });
      setNotice("Data peminjaman berhasil dihapus.");
      setLoans((current) => current.filter((item) => item.id !== loanId));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section className="bg-white dark:bg-gray-900 rounded-2xl shadow-xs border border-gray-100 dark:border-gray-800 p-6 sm:p-8">
      <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Daftar Peminjaman Saya
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Kelola status pengembalian dan riwayat peminjaman buku Anda.
          </p>
        </div>
        <Link
          to="/"
          className="text-sm font-medium text-primary-600 dark:text-primary-400 hover:underline"
        >
          ← Pinjam Buku Lain
        </Link>
      </div>

      {notice && (
        <div className="p-4 mb-4 text-sm text-emerald-800 rounded-lg bg-emerald-50 dark:bg-gray-800 dark:text-emerald-400 border border-emerald-200">
          {notice}
        </div>
      )}

      {error && (
        <div className="p-4 mb-4 text-sm text-red-800 rounded-lg bg-red-50 dark:bg-gray-800 dark:text-red-400 border border-red-200">
          <span className="font-medium">Error:</span> {error}
        </div>
      )}

      {loading ? (
        <p className="text-gray-500 dark:text-gray-400 py-8 text-center">
          Memuat daftar peminjaman...
        </p>
      ) : loans.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-dashed border-gray-300 dark:border-gray-700">
          <p className="text-gray-600 dark:text-gray-300">
            Belum ada peminjaman buku.
          </p>
          <Link
            to="/"
            className="mt-3 inline-block text-sm font-medium text-primary-600 hover:underline"
          >
            Lihat Katalog Buku
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {loans.map((loan) => {
            const isReturned = loan.status === "Dikembalikan";
            const isBusy = busyId === loan.id;

            return (
              <div
                key={loan.id}
                className="p-5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <span
                    className={`inline-block text-xs font-medium px-2.5 py-0.5 rounded-sm mb-2 ${
                      isReturned
                        ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300"
                        : "bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300"
                    }`}
                  >
                    {loan.status || "Dipinjam"}
                  </span>
                  <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                    {loan.book?.judul || `Buku #${loan.book_id}`}
                  </h2>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Tanggal Pinjam: {loan.tanggal_pinjam}
                    {loan.tanggal_kembali ? ` • Kembali: ${loan.tanggal_kembali}` : ""}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {!isReturned && (
                    <button
                      onClick={() => handleReturn(loan.id)}
                      disabled={isBusy}
                      className="text-white bg-primary-700 hover:bg-primary-800 font-medium rounded-lg text-sm px-4 py-2 cursor-pointer disabled:opacity-50"
                    >
                      {isBusy ? "Memproses..." : "Kembalikan"}
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(loan.id)}
                    disabled={isBusy}
                    className="text-white bg-red-600 hover:bg-red-700 font-medium rounded-lg text-sm px-4 py-2 cursor-pointer disabled:opacity-50"
                  >
                    Hapus
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}