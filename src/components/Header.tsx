"use client";

import Link from "next/link";
import { useState } from "react";
import { Search, ShoppingCart, User, Package, Menu, X } from "lucide-react";

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="w-full bg-[#D9D9D9] text-black shadow">
      <div className="container mx-auto flex items-center justify-between px-4 py-3">
        {/* Left: Logo */}
        <Link href="/" className="text-2xl font-bold tracking-wide">
          Vanyor
        </Link>

        {/* Desktop Search */}
        <div className="hidden lg:flex items-center flex-1 max-w-lg mx-6 bg-white rounded-lg px-3 py-1 text-black">
          <Search className="w-5 h-5 text-gray-500" />
          <input
            type="text"
            placeholder="Search for products..."
            className="ml-2 w-full outline-none"
          />
        </div>

        {/* Desktop Icons */}
        <div className="hidden md:flex items-center space-x-8">
          <Link
            href="/orders"
            className="flex flex-col items-center text-sm hover:text-gray-700"
          >
            <Package className="w-6 h-6 mb-1" />
            <span>Orders</span>
          </Link>

          <Link
            href="/cart"
            className="flex flex-col items-center text-sm hover:text-gray-700 relative"
          >
            <ShoppingCart className="w-6 h-6 mb-1" />
            <span>Cart</span>
          </Link>

          <Link
            href="/profile"
            className="flex flex-col items-center text-sm hover:text-gray-700"
          >
            <User className="w-6 h-6 mb-1" />
            <span>Profile</span>
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          className="md:hidden text-black"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X className="w-7 h-7" /> : <Menu className="w-7 h-7" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="md:hidden bg-white border-t border-gray-300">
          {/* Mobile Search */}
          {/* <div className="flex items-center px-4 py-2 bg-gray-100">
            <Search className="w-5 h-5 text-gray-500" />
            <input
              type="text"
              placeholder="Search..."
              className="ml-2 w-full outline-none"
            />
          </div> */}

          {/* Mobile Links */}
          <nav className="flex flex-col space-y-3 px-4 py-4">
            <Link
              href="/orders"
              className="flex items-center gap-2 text-gray-700 hover:text-black"
              onClick={() => setMenuOpen(false)}
            >
              <Package className="w-5 h-5" /> Orders
            </Link>

            <Link
              href="/cart"
              className="flex items-center gap-2 text-gray-700 hover:text-black relative"
              onClick={() => setMenuOpen(false)}
            >
              <ShoppingCart className="w-5 h-5" /> Cart
            </Link>

            <Link
              href="/profile"
              className="flex items-center gap-2 text-gray-700 hover:text-black"
              onClick={() => setMenuOpen(false)}
            >
              <User className="w-5 h-5" /> Profile
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
