"use client";

import { LayoutDashboard, ShoppingCart, Package, Users } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export default function AdminSidebar() {
  const [open, setOpen] = useState(false);

  const navItems = [
    { name: "Dashboard", icon: LayoutDashboard, href: "/admin-panel" },
    { name: "Products", icon: Package, href: "/admin-panel/products" },
    { name: "Orders", icon: ShoppingCart, href: "/admin-panel/orders" },
    { name: "Users", icon: Users, href: "/admin-panel/users" },
  ];

  return (
    <>
      {/* Mobile Toggle Button */}
      <button
        className="lg:hidden p-3 m-2 bg-gray-900 rounded-md"
        onClick={() => setOpen(!open)}
      >
        {open ? "Close" : "Menu"}
      </button>

      {/* Sidebar */}
      <aside
        className={`fixed lg:static top-0 left-0 h-full w-64 bg-white border-r shadow-md transform transition-transform duration-300 z-40
        ${open ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}
      >
        <div className="p-6 font-bold text-xl border-b text-black">
          Admin Panel
        </div>
        <nav className="p-4 space-y-2">
          {navItems.map((item, idx) => (
            <Link
              key={idx}
              href={item.href}
              className="flex items-center gap-3 px-4 py-2 rounded-md text-gray-700 hover:bg-blue-100 hover:text-blue-600"
            >
              <item.icon className="w-5 h-5" />
              {item.name}
            </Link>
          ))}
        </nav>
      </aside>
    </>
  );
}
