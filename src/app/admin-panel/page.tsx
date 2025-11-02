"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";
import {
  PieChart, Pie, Cell, Tooltip,
  BarChart, Bar, XAxis, YAxis, Legend, ResponsiveContainer
} from "recharts";

type Profile = { s_no: number; full_name?: string; email?: string };
type Order = { id: number; total_amount: number; status: string; user_id?: string; created_at?: string };
type Product = { id: number; name: string };
type Admin = { id: string; full_name?: string; email: string; user_id?: string };

export default function AdminDashboard() {
  const [users, setUsers] = useState<Profile[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [loading, setLoading] = useState(true);

  const router = useRouter();

  useEffect(() => {
    const session = localStorage.getItem("admin_session");
    if (!session) {
      router.push("/admin-login");
      return;
    }

    const fetchData = async () => {
      setLoading(true);
      try {
        const { data: userData } = await supabase.from("profiles").select("*");
        const { data: orderData } = await supabase.from("orders").select("*");
        const { data: productData } = await supabase.from("products").select("*");
        const { data: adminData } = await supabase.from("admins").select("*");

        setUsers(userData || []);
        setOrders(orderData || []);
        setProducts(productData || []);
        setAdmins(adminData || []);
      } catch (err) {
        console.error("Fetch error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [router]);

  // Stats
  const totalOrders = orders.length;
  const paidOrders = orders.filter(o => o.status === "Paid").length;
  const shippedOrders = orders.filter(o => o.status === "Shipped").length;
  const deliveredOrders = orders.filter(o => o.status === "Delivered").length;
  const revenue = orders.reduce((acc, curr) => acc + Number(curr.total_amount), 0);

  // New Stats
  const activeUsers = Array.from(new Set(orders.map(o => o.user_id))).length;
  const rejectedOrders = orders.filter(o => o.status !== "Delivered").length;

  // Pie Chart
  const orderStatusData = [
    { name: "Paid", value: paidOrders },
    { name: "Shipped", value: shippedOrders },
    { name: "Delivered", value: deliveredOrders },
  ];
  const COLORS = ["#FACC15", "#3B82F6", "#22C55E"];

  // Admin Performance
  const adminPerformance = admins.map(a => {
    const handled = orders.filter(o => o.user_id === a.user_id).length;
    return { name: a.full_name || a.email, orders: handled };
  });

  // Last 7 days revenue/orders
  const today = new Date();
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(today.getDate() - i);
    const dayOrders = orders.filter(o => {
      const orderDate = new Date(o.created_at || "");
      return orderDate.toDateString() === d.toDateString();
    });
    const totalRevenue = dayOrders.reduce((acc, o) => acc + Number(o.total_amount), 0);
    return { date: d.toLocaleDateString("en-US", { weekday: "short" }), revenue: totalRevenue, orders: dayOrders.length };
  }).reverse();

  if (loading) return <div className="flex justify-center items-center h-screen bg-[#fffdf5]">Loading...</div>;

  return (
    <div className="min-h-screen bg-[#fffdf5] px-6 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Admin Dashboard 👋</h1>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow text-center">
          <p className="text-gray-500">Total Orders</p>
          <h2 className="text-2xl font-bold text-gray-900">{totalOrders}</h2>
        </div>
        <div className="bg-yellow-50 p-6 rounded-xl shadow text-center">
          <p className="text-gray-600">Paid</p>
          <h2 className="text-2xl font-bold text-yellow-700">{paidOrders}</h2>
        </div>
        <div className="bg-blue-50 p-6 rounded-xl shadow text-center">
          <p className="text-gray-600">Shipped</p>
          <h2 className="text-2xl font-bold text-blue-700">{shippedOrders}</h2>
        </div>
        <div className="bg-green-50 p-6 rounded-xl shadow text-center">
          <p className="text-gray-600">Delivered</p>
          <h2 className="text-2xl font-bold text-green-700">{deliveredOrders}</h2>
        </div>
        <div className="bg-purple-50 p-6 rounded-xl shadow text-center">
          <p className="text-gray-600">Active Users</p>
          <h2 className="text-2xl font-bold text-purple-700">{activeUsers}</h2>
        </div>
        <div className="bg-red-50 p-6 rounded-xl shadow text-center">
          <p className="text-gray-600">Rejected / Undelivered</p>
          <h2 className="text-2xl font-bold text-red-700">{rejectedOrders}</h2>
        </div>
        <div className="bg-white p-6 rounded-xl shadow text-center">
          <p className="text-gray-500">Revenue</p>
          <h2 className="text-2xl font-bold text-red-700">₹{revenue.toLocaleString()}</h2>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow">
          <h3 className="text-lg font-semibold mb-4 text-gray-900">Order Status</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={orderStatusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                {orderStatusData.map((entry, index) => <Cell key={index} fill={COLORS[index]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white p-6 rounded-xl shadow">
          <h3 className="text-lg font-semibold mb-4 text-gray-900">Admin Agent Performance</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={adminPerformance}>
              <XAxis dataKey="name" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Legend />
              <Bar dataKey="orders" fill="#3B82F6" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Revenue & Orders Last 7 Days */}
      <div className="bg-white p-6 rounded-xl shadow mt-6">
        <h3 className="text-lg font-semibold mb-4 text-gray-900">Revenue & Orders (Last 7 Days)</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={last7Days} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="revenue" fill="#10B981" name="Revenue" />
            <Bar dataKey="orders" fill="#3B82F6" name="Orders" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
