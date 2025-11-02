"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import { Loader2, ShieldAlert } from "lucide-react";

export default function AdminLogin() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [attempts, setAttempts] = useState(0);
  const [isLocked, setIsLocked] = useState(false);
  const [lockTime, setLockTime] = useState<number | null>(null);

  // ✅ Check for session on load
  useEffect(() => {
    const session = localStorage.getItem("admin_session");
    if (session) router.push("/admin-panel");

    // 🔐 Check lock status
    const storedLock = localStorage.getItem("admin_lock_time");
    if (storedLock) {
      const lockEnd = parseInt(storedLock);
      if (Date.now() < lockEnd) {
        setIsLocked(true);
        setLockTime(lockEnd);
      } else {
        localStorage.removeItem("admin_lock_time");
      }
    }
  }, [router]);

  // 🕒 Countdown unlock
  useEffect(() => {
    if (isLocked && lockTime) {
      const interval = setInterval(() => {
        if (Date.now() >= lockTime) {
          setIsLocked(false);
          setAttempts(0);
          localStorage.removeItem("admin_lock_time");
        }
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [isLocked, lockTime]);

  const handleLogin = async () => {
    if (isLocked) return;

    setLoading(true);
    setError("");

    try {
      const { data, error } = await supabase
        .from("admins")
        .select("*")
        .eq("email", email)
        .eq("password", password)
        .single();

      if (error || !data) {
        const newAttempts = attempts + 1;
        setAttempts(newAttempts);

        // 🚨 Lock account after 5 failed attempts
        if (newAttempts >= 5) {
          const lockEnd = Date.now() + 5 * 60 * 1000; // 5 minutes
          localStorage.setItem("admin_lock_time", lockEnd.toString());
          setIsLocked(true);
          setLockTime(lockEnd);
          setError("Too many failed attempts. Try again after 5 minutes.");
        } else {
          setError(`Invalid credentials. Attempt ${newAttempts}/5`);
        }
      } else {
        localStorage.setItem("admin_session", JSON.stringify(data));
        localStorage.removeItem("admin_lock_time");
        router.push("/admin-panel");
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const remainingTime = lockTime
    ? Math.ceil((lockTime - Date.now()) / 1000)
    : 0;

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-gray-200 via-gray-300 to-gray-100">
      <div className="bg-white p-8 rounded-2xl shadow-2xl border border-gray-200 w-full max-w-md">
        <h1 className="text-3xl font-bold mb-6 text-center text-gray-800">
          Admin Login
        </h1>

        {error && (
          <p className="text-red-600 bg-red-100 border border-red-300 p-2 rounded text-center mb-4">
            {error}
          </p>
        )}

        {isLocked && (
          <div className="flex items-center justify-center gap-2 text-red-700 bg-red-50 border border-red-200 p-3 rounded mb-4">
            <ShieldAlert size={18} />
            <p className="text-sm font-semibold">
              Locked! Try again in {Math.ceil(remainingTime / 60)} min
            </p>
          </div>
        )}

        <div className="space-y-4">
          <input
            type="email"
            placeholder="Enter your email"
            disabled={isLocked}
            className="w-full p-3 rounded-lg bg-gray-100 text-gray-800 placeholder-gray-500 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400 disabled:opacity-50"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <input
            type="password"
            placeholder="Enter your password"
            disabled={isLocked}
            className="w-full p-3 rounded-lg bg-gray-100 text-gray-800 placeholder-gray-500 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400 disabled:opacity-50"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button
            onClick={handleLogin}
            disabled={loading || isLocked}
            className={`w-full flex items-center justify-center gap-2 bg-blue-500 hover:bg-blue-600 text-white py-3 rounded-lg font-semibold shadow-md transition-all duration-300 ${
              loading || isLocked ? "opacity-60 cursor-not-allowed" : ""
            }`}
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin" size={20} /> Logging in...
              </>
            ) : (
              "Login"
            )}
          </button>
        </div>

        <p className="text-gray-500 text-center mt-6 text-sm">
          © {new Date().getFullYear()} Vanyor Admin Panel. All Rights Reserved.
        </p>
      </div>
    </div>
  );
}
