"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import Link from "next/link";

export default function ContactPage() {
  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    const { error } = await supabase.from("contact_messages").insert([formData]);

    if (error) {
      setError("Failed to send message. Please try again.");
    } else {
      setSuccess("Your message has been sent successfully!");
      setFormData({
        full_name: "",
        email: "",
        phone: "",
        subject: "",
        message: "",
      });
    }
    setLoading(false);
  };

  return (
    <section className="min-h-screen bg-gray-50 text-gray-800">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="container mx-auto px-6 py-4 flex flex-wrap justify-center gap-6 text-sm sm:text-base font-medium">
          <Link href="/terms" className="text-gray-600 hover:text-blue-600 transition-colors">
            Terms & Conditions
          </Link>
          <Link href="/privacy" className="text-gray-600 hover:text-blue-600 transition-colors">
            Privacy Policy
          </Link>
          <Link href="/refund" className="text-gray-600 hover:text-blue-600 transition-colors">
            Refund Policy
          </Link>
          <Link href="/shipping" className="text-gray-600 hover:text-blue-600 transition-colors">
            Shipping Policy
          </Link>
          <Link href="/contact" className="text-blue-600 hover:text-blue-700 transition-colors">
            Contact Us
          </Link>
        </div>
      </header>

      {/* Main Contact Section */}
      <div className="container mx-auto px-6 py-12 max-w-3xl">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-center mb-8 text-gray-900">
          Contact Us
        </h1>

        <p className="text-center text-gray-600 mb-10">
          Have questions, feedback, or need support? Fill out the form below and we’ll
          get back to you as soon as possible.
        </p>

        <form
          onSubmit={handleSubmit}
          className="bg-white shadow-md rounded-xl p-6 sm:p-10 space-y-5"
        >
          <div className="grid sm:grid-cols-2 gap-4">
            <input
              type="text"
              name="full_name"
              placeholder="Full Name"
              value={formData.full_name}
              onChange={handleChange}
              required
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="email"
              name="email"
              placeholder="Email Address"
              value={formData.email}
              onChange={handleChange}
              required
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <input
            type="text"
            name="phone"
            placeholder="Phone Number"
            value={formData.phone}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          <input
            type="text"
            name="subject"
            placeholder="Subject"
            value={formData.subject}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          <textarea
            name="message"
            placeholder="Write your message..."
            value={formData.message}
            onChange={handleChange}
            required
            rows={5}
            className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          ></textarea>

          {error && <p className="text-red-600 text-sm">{error}</p>}
          {success && <p className="text-green-600 text-sm">{success}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white font-semibold py-3 rounded-lg hover:bg-blue-700 transition-all disabled:opacity-50"
          >
            {loading ? "Sending..." : "Send Message"}
          </button>
        </form>

        <div className="text-center mt-10 text-gray-600 text-sm">
          © {new Date().getFullYear()} VANYOR. All Rights Reserved.
        </div>
      </div>
    </section>
  );
}
