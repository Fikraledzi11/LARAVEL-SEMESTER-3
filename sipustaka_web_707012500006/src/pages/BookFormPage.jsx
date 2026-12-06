import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiRequest, getBookCoverUrl } from "../api/client";

const ACCEPTED_IMAGES = ".jpg,.jpeg,.png";
const MAX_COVER_SIZE = 2 * 1024 * 1024; // 2 MB

export default function BookFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [form, setForm] = useState({
    judul: "",
    penulis: "",
    penerbit: "",
    tahun_terbit: "",
    stok: "",
  });
  const [coverFile, setCoverFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [hasExistingCover, setHasExistingCover] = useState(false);
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isEdit) return;

    async function loadBook() {
      try {
        const res = await apiRequest(`/books/${id}`);
        const data = res?.data ?? res;
        setForm({
          judul: data.judul ?? "",
          penulis: data.penulis ?? "",
          penerbit: data.penerbit ?? "",
          tahun_terbit: String(data.tahun_terbit ?? ""),
          stok: String(data.stok ?? ""),
        });
        setHasExistingCover(Boolean(data.cover || data.cover_url));
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadBook();
  }, [id, isEdit]);

  useEffect(() => {
    if (!coverFile) {
      setPreviewUrl("");
      return;
    }
    const objectUrl = URL.createObjectURL(coverFile);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [coverFile]);

  function handleChange(event) {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  }

  function handleFileChange(event) {
    const selected = event.target.files[0] || null;
    if (selected && selected.size > MAX_COVER_SIZE) {
      setError("Ukuran file sampul maksimal 2 MB.");
      event.target.value = "";
      setCoverFile(null);
      return;
    }
    setError("");
    setCoverFile(selected);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    const formData = new FormData();
    formData.append("judul", form.judul);
    formData.append("penulis", form.penulis);
    formData.append("penerbit", form.penerbit);
    formData.append("tahun_terbit", form.tahun_terbit);
    formData.append("stok", form.stok);
    if (coverFile) formData.append("cover", coverFile);

    if (isEdit) {
      formData.append("_method", "PATCH");
    }

    try {
      const res = await apiRequest(isEdit ? `/books/${id}` : "/books", {
        method: "POST",
        body: formData,
      });
      const saved = res?.data ?? res;
      navigate(`/books/${saved?.id ?? id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="py-16 text-center">
        <div className="inline-block w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
        <p className="mt-4 text-gray-500 dark:text-gray-400">Memuat data buku...</p>
      </div>
    );
  }

  const displayedCover =
    previewUrl || (isEdit && hasExistingCover ? getBookCoverUrl(id) : "");

  return (
    <section className="max-w-2xl mx-auto my-6 p-6 sm:p-8 bg-white border border-gray-200 rounded-xl shadow-xs dark:bg-gray-800 dark:border-gray-700">
      <div className="mb-6">
        <Link
          to={isEdit ? `/books/${id}` : "/"}
          className="inline-flex items-center text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-primary-600"
        >
          ← Batal & Kembali
        </Link>
        <h1 className="mt-3 text-2xl font-bold text-gray-900 dark:text-white">
          {isEdit ? "Edit Data Buku" : "Tambah Buku Baru"}
        </h1>
      </div>

      {error && (
        <div className="p-4 mb-6 text-sm text-red-800 rounded-lg bg-red-50 dark:bg-gray-900 dark:text-red-400 border border-red-200">
          <span className="font-medium">Error:</span> {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block mb-1.5 text-sm font-medium text-gray-900 dark:text-white">
            Judul Buku
          </label>
          <input
            name="judul"
            value={form.judul}
            onChange={handleChange}
            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            required
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block mb-1.5 text-sm font-medium text-gray-900 dark:text-white">
              Penulis
            </label>
            <input
              name="penulis"
              value={form.penulis}
              onChange={handleChange}
              className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              required
            />
          </div>
          <div>
            <label className="block mb-1.5 text-sm font-medium text-gray-900 dark:text-white">
              Penerbit
            </label>
            <input
              name="penerbit"
              value={form.penerbit}
              onChange={handleChange}
              className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              required
            />
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block mb-1.5 text-sm font-medium text-gray-900 dark:text-white">
              Tahun Terbit
            </label>
            <input
              type="number"
              name="tahun_terbit"
              value={form.tahun_terbit}
              onChange={handleChange}
              className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              required
            />
          </div>
          <div>
            <label className="block mb-1.5 text-sm font-medium text-gray-900 dark:text-white">
              Stok
            </label>
            <input
              type="number"
              name="stok"
              value={form.stok}
              onChange={handleChange}
              className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              required
            />
          </div>
        </div>

        <div>
          <label className="block mb-1.5 text-sm font-medium text-gray-900 dark:text-white">
            Sampul Buku (jpg, jpeg, png — maks. 2 MB)
          </label>
          <input
            type="file"
            name="cover"
            accept={ACCEPTED_IMAGES}
            onChange={handleFileChange}
            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
          />

          {displayedCover && (
            <div className="mt-3">
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-1.5">
                Pratinjau Sampul:
              </p>
              <img
                src={displayedCover}
                alt="Pratinjau sampul"
                className="h-44 rounded-lg border border-gray-200 dark:border-gray-700 object-cover"
              />
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full text-white bg-primary-700 hover:bg-primary-800 font-medium rounded-lg text-sm px-5 py-3 dark:bg-primary-600 dark:hover:bg-primary-700 transition-colors disabled:opacity-50 cursor-pointer"
        >
          {submitting
            ? "Menyimpan..."
            : isEdit
            ? "Simpan Perubahan"
            : "Simpan Buku"}
        </button>
      </form>
    </section>
  );
}