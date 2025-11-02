"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { Loader2, Search, Download } from "lucide-react";
import jsPDF from "jspdf";
import QRCode from "qrcode";

interface Profile {
  id: string;
  full_name: string | null;
  phone: string | null;
  email: string | null;
  house_no?: string | null;
  building_name?: string | null;
  road_name?: string | null;
  area?: string | null;
  city?: string | null;
  state?: string | null;
  pincode?: string | null;
}

interface Order {
  id: number;
  user_id: string;
  payment_id: string | null;
  total_amount: number;
  status: string;
  created_at: string;
  profile?: Profile;
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filteredOrders, setFilteredOrders] = useState<Order[]>([]);
  const [activeTab, setActiveTab] = useState("All");
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  // ✅ Fetch Orders + Profiles
  useEffect(() => {
    const fetchOrders = async () => {
      setLoading(true);
      try {
        const { data: orderData, error: orderError } = await supabase
          .from("orders")
          .select("*")
          .order("created_at", { ascending: false });

        const { data: profileData, error: profileError } = await supabase
          .from("profiles")
          .select("*");

        if (orderError || profileError) throw orderError || profileError;

        const merged =
          orderData?.map((order) => {
            const profile = profileData?.find((p) => p.id === order.user_id);
            return { ...order, profile };
          }) || [];

        setOrders(merged);
        setFilteredOrders(merged);
      } catch (err) {
        console.error("Error fetching data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  // ✅ Update Status
  const handleStatusChange = async (id: number, newStatus: string) => {
    const { error } = await supabase
      .from("orders")
      .update({ status: newStatus })
      .eq("id", id);

    if (error) {
      console.error("Status update failed:", error);
      return;
    }

    const updated = orders.map((o) =>
      o.id === id ? { ...o, status: newStatus } : o
    );
    setOrders(updated);
    applyFilters(updated, search, activeTab);
  };

  // ✅ Filter Logic
  const applyFilters = (data: Order[], searchValue: string, tab: string) => {
    let result = data;

    if (tab !== "All") result = result.filter((o) => o.status === tab);

    if (searchValue.trim()) {
      const lower = searchValue.toLowerCase();
      result = result.filter(
        (o) =>
          o.profile?.full_name?.toLowerCase().includes(lower) ||
          o.profile?.email?.toLowerCase().includes(lower) ||
          o.payment_id?.toLowerCase().includes(lower)
      );
    }

    setFilteredOrders(result);
  };

  useEffect(() => {
    applyFilters(orders, search, activeTab);
  }, [search, activeTab, orders]);

  // ✅ Order Stats
  const totalOrders = orders.length;
  const paidOrders = orders.filter((o) => o.status === "Paid").length;
  const shippedOrders = orders.filter((o) => o.status === "Shipped").length;
  const deliveredOrders = orders.filter((o) => o.status === "Delivered").length;

  // ✅ Generate PDF Slip
  const generateSlip = async (order: Order) => {
    const doc = new jsPDF();
    const qrData = `${window.location.origin}/order/view?id=${order.id}`;
    const qrImage = await QRCode.toDataURL(qrData);

    const p = order.profile;

    const addressParts = [
      p?.house_no,
      p?.building_name,
      p?.road_name,
      p?.area,
      p?.city,
      p?.state,
      p?.pincode ? `(${p?.pincode})` : "",
    ]
      .filter(Boolean)
      .join(", ");

    doc.setFont("helvetica", "normal");
    doc.setFontSize(18);
    doc.text(" Vanyor Private Limited - Order Slip", 20, 20);

    doc.setFontSize(12);
    doc.text(`Order ID: ${order.id}`, 20, 40);
    doc.text(`Name: ${p?.full_name || "N/A"}`, 20, 50);
    doc.text(`Email: ${p?.email || "N/A"}`, 20, 60);
    doc.text(`Phone: ${p?.phone || "N/A"}`, 20, 70);
    doc.text(`Address: ${addressParts || "N/A"}`, 20, 80, { maxWidth: 160 });
    doc.text(`Total Amount: ₹ ${order.total_amount}`, 20, 90);
    doc.text(`Status: ${order.status}`, 20, 100);
    doc.text(`Date: ${new Date(order.created_at).toLocaleString()}`, 20, 110);
    doc.addImage(qrImage, "PNG", 150, 30, 40, 40);

    doc.setFontSize(10);
    doc.text(
      "Thank you for shopping with us! Visit again at www.vanyor.store",
      20,
      140
    );

    const pdfFileName = `order-slip-${order.id}.pdf`;
    doc.save(pdfFileName);
  };

  // ✅ Loading UI
  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen bg-[#fffdf5]">
        <Loader2 className="animate-spin w-10 h-10 text-gray-600" />
      </div>
    );
  }

  // ✅ Render UI
  return (
    <div className="min-h-screen bg-[#fffdf5] px-6 py-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">
        🛍️ Admin Orders Dashboard
      </h1>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Total Orders", count: totalOrders, color: "gray" },
          { label: "Paid", count: paidOrders, color: "yellow" },
          { label: "Shipped", count: shippedOrders, color: "blue" },
          { label: "Delivered", count: deliveredOrders, color: "green" },
        ].map((card) => (
          <div
            key={card.label}
            className={`bg-${card.color}-50 p-4 rounded-xl shadow border text-center`}
          >
            <p className="text-gray-600 text-sm">{card.label}</p>
            <h2 className={`text-2xl font-bold text-${card.color}-700 mt-1`}>
              {card.count}
            </h2>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-3 mb-6">
        {["All", "Paid", "Shipped", "Delivered"].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-6 py-2 rounded-full font-medium transition-all ${
              activeTab === tab
                ? "bg-blue-600 text-white shadow"
                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Search Bar */}
      <div className="relative mb-6 max-w-md">
        <Search className="absolute left-3 top-2.5 text-gray-500 w-5 h-5" />
        <input
          type="text"
          placeholder="Search by name, email, or payment ID..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none"
        />
      </div>

      {/* Orders Table */}
      <div className="overflow-x-auto bg-white rounded-xl shadow border">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-100 text-gray-700 text-left">
            <tr>
              <th className="px-4 py-3">#</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Phone</th>
              <th className="px-4 py-3">Total (₹)</th>
              <th className="px-4 py-3">Payment ID</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3 text-center">Slip</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.length > 0 ? (
              filteredOrders.map((order, i) => (
                <tr
                  key={order.id}
                  className="border-t hover:bg-gray-50 transition"
                >
                  <td className="px-4 py-3">{i + 1}</td>
                  <td className="px-4 py-3 font-medium text-gray-800">
                    {order.profile?.full_name || "N/A"}
                  </td>
                  <td className="px-4 py-3 text-gray-800">
                    {order.profile?.email || "-"}
                  </td>
                  <td className="px-4 py-3 text-gray-800">
                    {order.profile?.phone || "-"}
                  </td>
                  <td className="px-4 py-3 text-gray-800 font-semibold">
                    ₹{order.total_amount}
                  </td>
                  <td className="px-4 py-3 text-gray-800">
                    {order.payment_id || "-"}
                  </td>
                  <td className="px-4 py-3 text-gray-800">
                    <select
                      value={order.status}
                      onChange={(e) =>
                        handleStatusChange(order.id, e.target.value)
                      }
                      className={`px-2 py-1 rounded-md text-sm ${
                        order.status === "Paid"
                          ? "bg-yellow-100 text-yellow-700"
                          : order.status === "Shipped"
                          ? "bg-blue-100 text-blue-700"
                          : "bg-green-100 text-green-700"
                      }`}
                    >
                      <option value="Paid">Paid</option>
                      <option value="Shipped">Shipped</option>
                      <option value="Delivered">Delivered</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    {new Date(order.created_at).toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <button
                      onClick={() => generateSlip(order)}
                      className="text-blue-600 hover:text-blue-800 p-2 rounded-full transition"
                      title="Download Slip"
                    >
                      <Download className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={9}
                  className="text-center py-6 text-gray-500 font-medium"
                >
                  No {activeTab} Orders Found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
