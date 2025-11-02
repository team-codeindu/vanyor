"use client";

import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-white border-t border-gray-200 text-gray-700">
      <div className="container mx-auto px-6 py-12 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-10">
        {/* --- Brand Section --- */}
        <div>
          <h2 className="text-2xl font-extrabold text-blue-600 mb-4">VANYOR</h2>
          <p className="text-sm leading-relaxed text-gray-600">
            VANYOR is your trusted online shopping destination for premium
            products. We deliver quality, reliability, and exceptional service
            right to your doorstep.
          </p>
        </div>

        {/* --- Important Links --- */}
        <div>
          <h3 className="text-lg font-semibold mb-4">Important Links</h3>
          <ul className="space-y-2 text-sm">
            <li>
              <Link href="/" className="hover:text-blue-600 transition-colors">
                Home
              </Link>
            </li>
            <li>
              <Link
                href="/shop"
                className="hover:text-blue-600 transition-colors"
              >
                Shop
              </Link>
            </li>

            <li>
              <Link
                href="/terms-conditions"
                className="hover:text-blue-600 transition-colors"
              >
                Terms & Conditions
              </Link>
            </li>
            <li>
              <Link
                href="/privacy-policy"
                className="hover:text-blue-600 transition-colors"
              >
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link
                href="/refund-policy"
                className="hover:text-blue-600 transition-colors"
              >
                Refund Policy
              </Link>
            </li>
            <li>
              <Link
                href="/contact-us"
                className="hover:text-blue-600 transition-colors"
              >
                Contact Us
              </Link>
            </li>
          </ul>
        </div>

        {/* --- Customer Support --- */}
        <div>
          <h3 className="text-lg font-semibold mb-4">Customer Support</h3>
          <ul className="space-y-2 text-sm">
            <li className="flex items-center gap-2">
              <Mail size={16} className="text-blue-600" />
              <a
                href="mailto:support@vanyor.store"
                className="hover:text-blue-600 transition-colors"
              >
                support@vanyor.store
              </a>
            </li>
            <li className="flex items-center gap-2">
              <Phone size={16} className="text-blue-600" />
              <a
                href="tel:+919876543210"
                className="hover:text-blue-600 transition-colors"
              >
                +91 98765 43210
              </a>
            </li>
            <li className="flex items-center gap-2">
              <MapPin size={16} className="text-blue-600" />
              <span>New Delhi, India</span>
            </li>
          </ul>
        </div>

        {/* --- Codeindu Credits --- */}
        <div>
          <h3 className="text-lg font-semibold mb-4">Developed By</h3>
          <p className="text-sm text-gray-600 leading-relaxed">
            This e-commerce website is designed and developed by{" "}
            <Link
              href="https://codeindu.com"
              target="_blank"
              className="font-semibold text-blue-600 hover:underline"
            >
              CodeIndu – Code Innovative Network for Digital Upliftment
            </Link>
            , a full-service IT consultancy and digital solutions provider
            dedicated to helping businesses grow through innovation, technology,
            and strategy.
          </p>
        </div>
      </div>

      {/* --- Bottom Bar --- */}
      <div className="border-t border-gray-200 py-4 text-center text-sm text-gray-600 bg-gray-50">
        <p>
          © {new Date().getFullYear()}{" "}
          <span className="font-semibold text-blue-600">VANYOR.store</span> |
          All Rights Reserved
        </p>
      </div>
    </footer>
  );
}
