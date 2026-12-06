import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './Navbar';
import Home from './Home';
import About from './About';
import Passwords from './Passwords';
import Generate from './Generate';
import Auth from './Auth';
import { useAuth } from './AuthContext';

function Protected({ children }) {
  const { user, key, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 grid place-items-center text-slate-300">
        Loading PassVault…
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  if (!key) return <Auth mode="unlock" />;
  return children;
}

export default function App() {
  const { user } = useAuth();

  return (
    <>
      <ToastContainer position="top-right" theme="dark" />
      <Routes>
        <Route path="/login" element={user ? <Navigate to="/" /> : <Auth />} />
        <Route
          path="/register"
          element={user ? <Navigate to="/" /> : <Auth mode="register" />}
        />
        <Route
          path="/about"
          element={
            <>
              <Navbar />
              <About />
            </>
          }
        />
        <Route
          path="/*"
          element={
            <Protected>
              <Navbar />
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/passwords" element={<Passwords />} />
                <Route path="/generator" element={<Generate />} />
                <Route path="*" element={<Navigate to="/" />} />
              </Routes>
            </Protected>
          }
        />
      </Routes>
    </>
  );
}
