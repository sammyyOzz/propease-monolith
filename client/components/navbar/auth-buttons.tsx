import { useAuth } from "@/lib/auth";
import Link from "next/link";

function AuthButtons() {
  const { user } = useAuth();

  return (
    <>
      {user ? (
        <div className="hidden md:flex items-center gap-3">
          <Link
            href="/dashboard"
            className="px-4 py-1.5 text-sm font-semibold text-black bg-yellow-400 hover:bg-yellow-300 rounded-sm transition-colors uppercase tracking-wide"
            style={{
              fontFamily: "'Syne', sans-serif",
              fontSize: "0.75rem",
              letterSpacing: "0.08em",
            }}
          >
            Dashboard
          </Link>
        </div>
      ) : (
        <div className="hidden md:flex items-center gap-3">
          <Link
            href="/auth/login"
            className="text-sm font-semibold text-white hover:text-yellow-400 transition-colors uppercase tracking-wide"
            style={{
              fontFamily: "'Syne', sans-serif",
              fontSize: "0.75rem",
              letterSpacing: "0.08em",
            }}
          >
            Login
          </Link>
          <Link
            href="/auth/signup"
            className="px-4 py-1.5 text-sm font-semibold text-black bg-yellow-400 hover:bg-yellow-300 rounded-sm transition-colors uppercase tracking-wide"
            style={{
              fontFamily: "'Syne', sans-serif",
              fontSize: "0.75rem",
              letterSpacing: "0.08em",
            }}
          >
            Sign Up
          </Link>
        </div>
      )}
    </>
  );
}

export default AuthButtons;
