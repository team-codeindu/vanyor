"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

export default function LoginPage() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    phone: "",
    otp: "",
  });
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [otpSent, setOtpSent] = useState(false);
  const [timer, setTimer] = useState(0);
  const [loading, setLoading] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);

  useEffect(() => {
    const checkSession = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (session?.user) {
        router.push("/cart");
      } else {
        setCheckingSession(false);
      }
    };

    checkSession();
  }, [router]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timer]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const validate = () => {
    const newErrors: { [key: string]: string } = {};
    if (!formData.phone.trim()) newErrors.phone = "Phone is required";
    else if (!/^\d{10}$/.test(formData.phone))
      newErrors.phone = "Phone must be 10 digits";
    if (!otpSent) newErrors.otp = "Please send OTP first";
    if (!formData.otp.trim()) newErrors.otp = "OTP is required";
    return newErrors;
  };

  const handleSendOtp = async () => {
    if (!formData.phone.trim() || !/^\d{10}$/.test(formData.phone)) {
      setErrors({ phone: "Enter a valid 10-digit phone number first" });
      return;
    }
    setErrors({});
    setLoading(true);
    const { error } = await supabase.auth.signInWithOtp({
      phone: "+91" + formData.phone,
    });
    setLoading(false);
    if (error) {
      setErrors({ phone: error.message });
      return;
    }
    setOtpSent(true);
    setTimer(120);
  };

  const handleResendOtp = async () => {
    setLoading(true);
    const { error } = await supabase.auth.signInWithOtp({
      phone: "+91" + formData.phone,
    });
    setLoading(false);
    if (error) {
      setErrors({ phone: error.message });
      return;
    }
    setTimer(120);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setErrors({});
    setLoading(true);

    const { data, error } = await supabase.auth.verifyOtp({
      phone: "+91" + formData.phone,
      token: formData.otp,
      type: "sms",
    });

    setLoading(false);

    if (error || !data?.user) {
      setErrors({
        otp: error?.message || "OTP verification failed",
      });
      return;
    }

    router.push("/cart");
  };

  if (checkingSession) {
    return (
      <div className="flex items-center justify-center h-screen w-screen bg-[#bdb8b8]">
        <div className="text-center">
          <div className="loader mb-4"></div>
          <p className="text-lg font-medium text-gray-800">
            Hold on, we’re verifying your session...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#bdb8b8] flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md bg-[#ceccce] rounded-xl shadow-2xl p-6 sm:p-8">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-black">
            Login to Your Account
          </h1>
          <p className="text-sm text-gray-700 mt-1">
            Not Registered?{" "}
            <a
              href="/register"
              className="text-[#0a9438] font-medium hover:text-[#087a30]"
            >
              Create an account.
            </a>
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1 uppercase">
              Mobile Number *
            </label>
            <div className="flex rounded-lg border border-gray-600 overflow-hidden">
              <span className="px-3 py-3 text-gray-800 bg-[#e7dfdf]">+91</span>
              <input
                type="text"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="Enter your number"
                className="flex-1 px-4 py-3 bg-[#f1eded] text-black focus:outline-none focus:ring-2 focus:ring-emerald-800 placeholder:text-gray-400"
                disabled={otpSent}
              />
            </div>
            {errors.phone && (
              <p className="text-red-500 text-sm mt-1">{errors.phone}</p>
            )}
          </div>

          {otpSent && (
            <div>
              <label className="block text-xs font-semibold text-gray-900 mb-1 uppercase">
                OTP *
              </label>
              <input
                type="text"
                name="otp"
                value={formData.otp}
                onChange={handleChange}
                placeholder="Enter OTP"
                className="w-full rounded-lg bg-[#e4e2e2] text-black border border-gray-600 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-900 placeholder:text-gray-900"
              />
              {errors.otp && (
                <p className="text-red-500 text-sm mt-1">{errors.otp}</p>
              )}
            </div>
          )}

          <div className="flex justify-end">
            {!otpSent ? (
              <button
                type="button"
                onClick={handleSendOtp}
                className="px-4 py-2 bg-emerald-500 text-black rounded-lg hover:bg-emerald-600 transition"
                disabled={loading}
              >
                {loading ? "Sending OTP..." : "Send OTP"}
              </button>
            ) : timer > 0 ? (
              <span className="text-sm text-[#22202055]">
                Resend OTP in {timer}s
              </span>
            ) : (
              <button
                type="button"
                onClick={handleResendOtp}
                className="px-4 py-2  bg-gray-600  text-gray-200 rounded-lg  hover:bg-gray-500 transition"
                disabled={loading}
              >
                {loading ? "Resending OTP..." : "Resend OTP"}
              </button>
            )}
          </div>

          <button
            type="submit"
            className="w-full bg-emerald-500 cursor-pointer text-white py-3 rounded-lg font-semibold hover:bg-emerald-600 transition"
            disabled={!otpSent || loading}
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>
      </div>
    </div>
  );
}
