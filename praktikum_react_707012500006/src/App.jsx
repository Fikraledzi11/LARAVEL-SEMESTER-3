import { Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import LoginPage from "./pages/LoginPage";
import NotFoundPage from "./pages/NotFoundPage";
import PostDetailPage from "./pages/PostDetailPage";
import PostFormPage from "./pages/PostFormPage";
import PostsPage from "./pages/PostsPage";
import RegisterPage from "./pages/RegisterPage";
import ProtectedRoute from "./routes/ProtectedRoute";

export default function App() {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-900">
      <Navbar /> di taro di luar karena agar papan menu selalu tempil di semua halaman

      <main className="flex-1 max-w-screen-xl w-full mx-auto px-4 py-8">
        <Routes>//Mencocokan alamt url dengan kompenen halaman yang di buka 
          <Route path="/" element={<PostsPage />} />
          <Route path="/posts/:id" element={<PostDetailPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/posts/new" element={<PostFormPage />} />
            <Route path="/posts/:id/edit" element={<PostFormPage />} />
          </Route>

          <Route path="*" element={<NotFoundPage />} /> untuk menampilkan notfound kalo urlnya enggak cocok dengan dengan rute atau halaman enggak tersedia gitulah
        </Routes>
      </main>
    </div>
  );
}