"use client";

import Link from "next/link";

export default function TermsPage() {
  return (
    <section className="min-h-screen bg-gray-50 text-gray-800">
      {/* ---------- Header Section ---------- */}
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="container mx-auto px-6 py-4 flex flex-wrap justify-center gap-6 text-sm sm:text-base font-medium">
          <Link
            href="/terms"
            className="text-blue-600 hover:text-blue-700 transition-colors"
          >
            Terms & Conditions
          </Link>
          <Link
            href="/privacy"
            className="text-gray-600 hover:text-blue-600 transition-colors"
          >
            Privacy Policy
          </Link>
          <Link
            href="/refund"
            className="text-gray-600 hover:text-blue-600 transition-colors"
          >
            Refund Policy
          </Link>
          <Link
            href="/shipping"
            className="text-gray-600 hover:text-blue-600 transition-colors"
          >
            Shipping Policy
          </Link>
          <Link
            href="/contact"
            className="text-gray-600 hover:text-blue-600 transition-colors"
          >
            Contact Us
          </Link>
        </div>
      </header>

      {/* ---------- Main Content ---------- */}
      <div className="container mx-auto px-6 py-12 max-w-4xl">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-center mb-8 text-gray-900">
          Terms and Conditions
        </h1>

        <p className="mb-6">
          Welcome to <strong>VANYOR</strong>! These Terms and Conditions outline the
          rules and regulations for the use of our e-commerce platform,
          accessible at <strong>www.vanyor.com</strong>. By accessing or using our
          website, you agree to comply with and be bound by these terms.
        </p>

        <h2 className="text-2xl font-semibold mt-8 mb-3">1. General Information</h2>
        <p className="mb-6">
          VANYOR is an online platform offering a range of products for purchase.
          By placing an order on our website, you agree that all information you
          provide is true, accurate, and complete. We reserve the right to
          refuse service, terminate accounts, or cancel orders at our discretion
          if we suspect fraudulent or abusive behavior.
        </p>

        <h2 className="text-2xl font-semibold mt-8 mb-3">2. Product Information</h2>
        <p className="mb-6">
          We strive to ensure that product images, descriptions, and prices are
          accurate. However, minor variations may occur due to screen
          differences or supplier updates. VANYOR reserves the right to change or
          discontinue any product at any time without notice.
        </p>

        <h2 className="text-2xl font-semibold mt-8 mb-3">3. Pricing and Payments</h2>
        <p className="mb-6">
          All prices listed are in INR (₹) and inclusive of applicable taxes,
          unless stated otherwise. Payments are processed securely via trusted
          gateways such as Razorpay, ensuring your financial details are kept
          safe. Orders will only be processed upon successful payment
          confirmation.
        </p>

        <h2 className="text-2xl font-semibold mt-8 mb-3">4. Shipping & Delivery</h2>
        <p className="mb-6">
          We aim to deliver your products within the estimated timelines. Delays
          may occur due to unforeseen circumstances like weather conditions,
          courier issues, or incorrect address details. VANYOR is not liable for
          such delays but will assist in resolving them promptly.
        </p>

        <h2 className="text-2xl font-semibold mt-8 mb-3">5. Returns & Refunds</h2>
        <p className="mb-6">
          Customers can request a return or refund according to our{" "}
          <Link href="/refund" className="text-blue-600 hover:underline">
            Refund Policy
          </Link>
          . Products must be unused, in original packaging, and returned within
          the allowed time frame. Refunds will be processed to the original
          payment method once the item passes quality checks.
        </p>

        <h2 className="text-2xl font-semibold mt-8 mb-3">6. User Accounts</h2>
        <p className="mb-6">
          When creating an account, you are responsible for maintaining the
          confidentiality of your credentials. VANYOR will not be liable for any
          loss arising from unauthorized access caused by your negligence.
        </p>

        <h2 className="text-2xl font-semibold mt-8 mb-3">7. Intellectual Property</h2>
        <p className="mb-6">
          All content on VANYOR, including text, graphics, logos, and images, is
          owned by VANYOR and protected under applicable copyright laws. You may
          not reproduce or distribute any content without prior written consent.
        </p>

        <h2 className="text-2xl font-semibold mt-8 mb-3">8. Limitation of Liability</h2>
        <p className="mb-6">
          VANYOR shall not be liable for any direct, indirect, or consequential
          damages arising out of the use or inability to use our website or
          products. Our total liability shall not exceed the amount paid by you
          for the specific order in question.
        </p>

        <h2 className="text-2xl font-semibold mt-8 mb-3">9. Changes to Terms</h2>
        <p className="mb-6">
          VANYOR reserves the right to modify these Terms and Conditions at any
          time. Updates will be posted on this page, and continued use of our
          services implies acceptance of the revised terms.
        </p>

        <h2 className="text-2xl font-semibold mt-8 mb-3">10. Contact Information</h2>
        <p className="mb-6">
          For any questions or concerns regarding these terms, please contact us
          at{" "}
          <a href="mailto:support@vanyor.com" className="text-blue-600 hover:underline">
            support@vanyor.com
          </a>
          .
        </p>

        <p className="mt-10 text-gray-600 text-sm text-center">
          © {new Date().getFullYear()} VANYOR. All Rights Reserved.
        </p>
      </div>
    </section>
  );
}
