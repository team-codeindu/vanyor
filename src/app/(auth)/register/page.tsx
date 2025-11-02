"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

type FormData = {
  name: string;
  phone: string;
  otp: string;
  agreed: boolean;
};

export default function RegisterPage() {
  const router = useRouter();
  const [formData, setFormData] = useState<FormData>({
    name: "",
    phone: "",
    otp: "",
    agreed: false,
  });
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [otpSent, setOtpSent] = useState(false);
  const [timer, setTimer] = useState(0);
  const [loading, setLoading] = useState(false);
  const [checkingUser, setCheckingUser] = useState(true);

  // Redirect logged-in user away from register page
  useEffect(() => {
    async function checkIfUserLoggedIn() {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (session?.user) {
        router.push("/"); // Change to your desired redirect route for logged-in users
      } else {
        setCheckingUser(false);
      }
    }
    checkIfUserLoggedIn();
  }, [router]);

  // Your existing checkUserByPhone logic combined here for clarity
  useEffect(() => {
    async function checkUserByPhone() {
      if (!checkingUser && formData.phone) {
        try {
          const { data: profile, error } = await supabase
            .from("profiles")
            .select("phone")
            .eq("phone", formData.phone)
            .single();

          if (error && error.code !== "PGRST116") {
            console.error("Error checking profile phone:", error);
            return;
          }

          if (profile) {
            alert(
              "Account with this phone already exists. Redirecting to login."
            );
            router.push("/login");
          }
        } catch (error) {
          console.error("Profile phone check failed:", error);
        }
      }
    }
    checkUserByPhone();
  }, [formData.phone, checkingUser, router]);

  useEffect(() => {
    let interval: NodeJS.Timeout | undefined;
    if (timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timer]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLInputElement>
  ) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const validate = () => {
    const newErrors: { [key: string]: string } = {};
    if (!formData.name.trim()) newErrors.name = "Name is required";
    if (!formData.phone.trim()) newErrors.phone = "Phone is required";
    else if (!/^\d{10}$/.test(formData.phone))
      newErrors.phone = "Phone must be 10 digits";
    if (!formData.agreed)
      newErrors.agreed = "You must accept terms and conditions";
    if (!otpSent) newErrors.otp = "Please send OTP first";
    if (!formData.otp.trim()) newErrors.otp = "OTP is required";
    return newErrors;
  };

  const handleSendOtp = async () => {
    setErrors({});
    if (!formData.phone.trim() || !/^\d{10}$/.test(formData.phone)) {
      setErrors({ phone: "Enter a valid 10-digit phone number first" });
      return;
    }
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
    setLoading(true);
    setErrors({});

    try {
      const { data, error: verifyError } = await supabase.auth.verifyOtp({
        phone: "+91" + formData.phone,
        token: formData.otp,
        type: "sms",
      });

      if (verifyError || !data?.user) {
        throw verifyError || new Error("OTP verification failed");
      }

      const { error: dbError } = await supabase.from("profiles").insert([
        {
          id: data.user.id,
          full_name: formData.name,
          phone: "+91" + formData.phone,
          email: data.user.email || null,
        },
      ]);

      if (dbError) {
        throw dbError;
      }

      router.push("/cart");
    } catch (err: unknown) {
      setErrors({
        otp:
          typeof err === "object" && err !== null && "message" in err
            ? String((err as { message?: string }).message)
            : "OTP verification failed or user creation error",
      });
    } finally {
      setLoading(false);
    }
  };

  if (checkingUser) {
    return (
      <div className="flex items-center justify-center h-screen w-screen bg-[#b7bec9]">
        <div className="text-center">
          <div className="loader mb-4"></div>
          <p className="text-lg font-medium text-gray-800">
            Loading your data. This will only take a moment...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#b7bec9] flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md bg-[#dae0e6] rounded-xl shadow-2xl p-6 sm:p-8">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-[#0f0e0e]">
            Register Account
          </h1>
          <p className="text-sm text-gray-700 mt-1 ">
            Already Registered?{" "}
            <a
              href="/login"
              className="text-[#ce0a0a] font-medium hover:text-emerald-300"
            >
              Login here.
            </a>
          </p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1 uppercase">
              Name *
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter your name"
              className="w-full rounded-lg bg-gray-300 text-black border border-gray-600 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-900 placeholder:text-gray-400"
              disabled={otpSent || loading}
              required
            />
            {errors.name && (
              <p className="text-red-500 text-sm mt-1">{errors.name}</p>
            )}
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1 uppercase">
              Mobile Number *
            </label>
            <div className="flex rounded-lg border border-gray-600 overflow-hidden">
              <span className="px-3 py-3 text-gray-400 bg-gray-300">+91</span>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="Enter your number"
                className="flex-1 px-4 py-3 bg-gray-00 text-white focus:outline-none focus:ring-2 focus:ring-emerald-900 placeholder:text-gray-400"
                disabled={otpSent || loading}
                pattern="[0-9]{10}"
                maxLength={10}
                required
              />
            </div>
            {errors.phone && (
              <p className="text-red-500 text-sm mt-1">{errors.phone}</p>
            )}
          </div>
          {otpSent && (
            <div>
              <label className="block text-xs font-semibold text-gray-400 mb-1 uppercase">
                OTP *
              </label>
              <input
                type="text"
                name="otp"
                value={formData.otp}
                onChange={handleChange}
                placeholder="Enter OTP"
                className="w-full rounded-lg bg-gray-700 text-white border border-gray-600 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500 placeholder:text-gray-400"
                required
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
                className="px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition"
                disabled={loading}
              >
                {loading ? "Sending OTP..." : "Send OTP"}
              </button>
            ) : timer > 0 ? (
              <span className="text-sm text-gray-400">
                Resend OTP in {timer}s
              </span>
            ) : (
              <button
                type="button"
                onClick={handleResendOtp}
                className="px-4 py-2 bg-gray-600 text-gray-200 rounded-lg hover:bg-gray-500 transition"
                disabled={loading}
              >
                {loading ? "Resending OTP..." : "Resend OTP"}
              </button>
            )}
          </div>
          <div className="flex items-center mt-2">
            <input
              type="checkbox"
              name="agreed"
              checked={formData.agreed}
              onChange={handleChange}
              className="h-4 w-4 text-emerald-500 border-gray-600 focus:ring-emerald-500"
              disabled={loading}
              required
            />
            <span className="ml-2 text-gray-400 text-xs">
              I agree to the{" "}
              <a href="/terms" className="text-emerald-400 hover:underline">
                Terms and Conditions
              </a>
              *
            </span>
          </div>
          {errors.agreed && (
            <p className="text-red-500 text-sm mt-1">{errors.agreed}</p>
          )}
          <button
            type="submit"
            className="w-full bg-emerald-500 text-white py-3 rounded-lg font-semibold hover:bg-emerald-600 transition"
            disabled={!otpSent || loading}
          >
            {loading ? "Registering..." : "Register"}
          </button>
        </form>
      </div>
    </div>
  );
}
