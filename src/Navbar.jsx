import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { LockKeyhole, LogOut, KeyRound, PlusCircle, Info } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const nav = useNavigate();

  async function exit() {
    await logout();
    nav('/login');
  }

  return (
    <nav className="sticky top-0 z-50 border-b border-white/10 bg-slate-950/90 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:px-5">
        <Link to="/" className="flex items-center gap-2 text-lg font-bold sm:text-xl">
          <span className="rounded-lg bg-blue-600 p-2">
            <LockKeyhole size={19} />
          </span>
          <span>PassVault</span>
        </Link>

        <div className="flex items-center gap-3 text-sm sm:gap-5">
          {user && (
            <>
              <Link to="/" className="navlink">
                <PlusCircle size={16} />
                <span>Add</span>
              </Link>
              <Link to="/passwords" className="navlink">
                <KeyRound size={16} />
                <span>Vault</span>
              </Link>
              <Link to="/generator" className="navlink">
                <span>Generator</span>
              </Link>
            </>
          )}
          <Link to="/about" className="navlink hidden sm:flex">
            <Info size={16} />
            <span>About</span>
          </Link>
          {user ? (
            <button
              onClick={exit}
              className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-slate-300 hover:bg-white/10"
              aria-label="Sign out"
            >
              <LogOut size={16} />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          ) : (
            <Link
              to="/login"
              className="rounded-lg bg-blue-600 px-3.5 py-2 font-medium text-white hover:bg-blue-500"
            >
              Sign in
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
