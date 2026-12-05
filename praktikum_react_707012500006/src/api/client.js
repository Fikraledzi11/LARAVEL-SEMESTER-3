const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:8000/api";

export async function apiRequest(path, options = {}) { //agar bisa terhubung dengan reaact js dan backend laravel
  const token = localStorage.getItem("access_token");   //kenapa harus di panggil sama halmaan karena bair halaman memeilik standart aturan yang sama tanpa harus nuli kode yang sama di setiap file
  const isFormData = options.body instanceof FormData;
  const headers = {
    // Accept wajib agar Laravel selalu membalas dalam format JSON
    Accept: "application/json", //meminta laravel agar sellau mengirim balasan dalam format json termasuk saat terjadi error 
    // FormData (upload file) tidak boleh diberi Content-Type manual
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error(
      "Tidak dapat terhubung ke server. Pastikan backend Laravel (php artisan serve) sedang berjalan.",
    );
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    // Token Sanctum tidak berlaku lagi (sudah logout atau dihapus) saaat token udah kadaluarsa atau di  hapus database
    if (response.status === 401 && token) {
      localStorage.removeItem("access_token");
      localStorage.removeItem("user");
      window.dispatchEvent(new Event("auth:expired"));
    }

    // Error validasi 422 Laravel: { message, errors: { field: [pesan] } }
    const validationMessage = data?.errors
      ? Object.values(data.errors).flat().join(" ")
      : "";
    const message =
      validationMessage ||
      data?.message ||
      `Request gagal dengan status ${response.status}`;

    const error = new Error(message);
    error.status = response.status;
    error.errors = data?.errors || null;
    throw error;
  }

  return data;
}