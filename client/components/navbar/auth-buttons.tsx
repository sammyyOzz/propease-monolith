import { useAuth } from "@/lib/auth";
import Link from "next/link";

const primary =
  "rounded-full bg-yellow-400 px-5 py-2 text-sm font-semibold text-black transition-colors hover:bg-yellow-300";

function AuthButtons() {
  const { user } = useAuth();

  return (
    <>
      {user ? (
        <div className="hidden lg:flex items-center gap-2">
          <Link href="/dashboard" className={primary}>
            Dashboard
          </Link>
        </div>
      ) : (
        <div className="hidden lg:flex items-center gap-2">
          <Link
            href="/auth/login"
            className="rounded-full px-4 py-2 text-sm font-semibold text-white/85 transition-colors hover:bg-white/10 hover:text-white"
          >
            Login
          </Link>
          <Link href="/auth/signup" className={primary}>
            Sign Up
          </Link>
        </div>
      )}
    </>
  );
}

export default AuthButtons;
