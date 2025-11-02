"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { supabase } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";

type OrderItem = {
  name: string;
  qty: number;
  price: number;
  img?: string;
};

type OrderStatus = "Paid" | "Confirmed" | "Shipped" | "Delivered";

type Order = {
  id: number;
  user_id: string;
  status: OrderStatus;
  total_amount: number;
  created_at: string;
  delivered_at?: string; // ✅ Add this in Supabase
  items?: OrderItem[];
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const router = useRouter();

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
          router.push("/login");
          return;
        }

        const { data, error } = await supabase
          .from("orders")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false });

        if (error) throw error;

        // 🧠 Filter only recent (delivered < 30 days) OR not delivered yet
        const filteredOrders = (data as Order[]).filter((order) => {
          if (order.status !== "Delivered") return true;
          if (!order.delivered_at) return true;

          const daysPassed =
            (new Date().getTime() - new Date(order.delivered_at).getTime()) /
            (1000 * 60 * 60 * 24);

          return daysPassed < 30; // ✅ Hide orders older than 30 days
        });

        if (filteredOrders.length === 0) {
          setMessage(
            "📦 No recent orders found. Older (30+ days) orders are hidden for clarity."
          );
        }

        setOrders(filteredOrders);
      } catch (err) {
        console.error("Error fetching orders:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [router]);

  if (loading) {
    return (
      <main className="py-12 bg-gray-50 min-h-screen flex justify-center items-center">
        <p className="text-gray-600 text-lg">Loading your orders...</p>
      </main>
    );
  }

  return (
    <main className="py-12 bg-gray-50 min-h-screen">
      <div className="container mx-auto px-6">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">My Orders</h1>

        {message && (
          <div className="mb-6 bg-blue-100 text-blue-800 px-4 py-2 rounded-md text-sm font-medium">
            {message}
          </div>
        )}

        {orders.length === 0 ? (
          <p className="text-gray-600">You haven’t placed any recent orders.</p>
        ) : (
          <div className="space-y-8">
            {orders.map((order) => {
              const now = new Date();
              let infoMessage = "";
              let bgColor = "bg-gray-50";

              if (order.status === "Delivered" && order.delivered_at) {
                const daysPassed =
                  (now.getTime() - new Date(order.delivered_at).getTime()) /
                  (1000 * 60 * 60 * 24);

                if (daysPassed < 15) {
                  infoMessage = `🕒 Delivered ${Math.floor(
                    daysPassed
                  )} days ago — Review period ongoing.`;
                  bgColor = "bg-yellow-50";
                } else if (daysPassed < 30) {
                  infoMessage = `📦 Delivered ${Math.floor(
                    daysPassed
                  )} days ago — Will hide after 30 days.`;
                  bgColor = "bg-green-50";
                }
              }

              return (
                <div
                  key={order.id}
                  className={`${bgColor} shadow-md rounded-lg p-6 transition-all duration-500`}
                >
                  {/* Order Header */}
                  <div className="flex flex-col md:flex-row md:items-center justify-between border-b pb-4 mb-4">
                    <div>
                      <h2 className="text-lg font-semibold text-gray-800">
                        Order #{order.id}
                      </h2>
                      <p className="text-sm text-gray-500">
                        Placed on{" "}
                        {new Date(order.created_at).toLocaleDateString("en-IN")}
                      </p>
                    </div>
                    <div className="mt-3 md:mt-0">
                      <span
                        className={`px-3 py-1 text-sm font-medium rounded-full ${
                          order.status === "Delivered"
                            ? "bg-green-100 text-green-700"
                            : order.status === "Shipped"
                            ? "bg-yellow-100 text-yellow-700"
                            : order.status === "Confirmed"
                            ? "bg-blue-100 text-blue-700"
                            : "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {order.status}
                      </span>
                    </div>
                  </div>

                  {/* Info Message */}
                  {infoMessage && (
                    <p className="text-sm text-gray-700 mb-4 italic">
                      {infoMessage}
                    </p>
                  )}

                  {/* Order Items */}
                  <div className="space-y-4">
                    {order.items?.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between"
                      >
                        <div className="flex items-center gap-4">
                          <Image
                            src={item.img || "/images/products/default.jpg"}
                            alt={item.name}
                            width={60}
                            height={60}
                            className="rounded-lg object-cover"
                          />
                          <div>
                            <h3 className="font-medium text-gray-800">
                              {item.name}
                            </h3>
                            <p className="text-sm text-gray-500">
                              Qty: {item.qty}
                            </p>
                          </div>
                        </div>
                        <p className="font-semibold text-gray-800">
                          ₹{item.price}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Progress Bar */}
                  <div className="mt-6">
                    <OrderProgress status={order.status} />
                  </div>

                  {/* Total */}
                  <div className="mt-6 flex justify-between items-center border-t pt-4">
                    <p className="font-semibold text-gray-800">
                      Total: ₹{order.total_amount}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}

function OrderProgress({ status }: { status: OrderStatus }) {
  const stages: OrderStatus[] = ["Paid", "Confirmed", "Shipped", "Delivered"];
  const currentIndex = stages.indexOf(status);

  return (
    <div className="w-full mt-4">
      <div className="flex justify-between mb-2 text-sm font-medium text-gray-700">
        {stages.map((stage, index) => (
          <div key={stage} className="flex flex-col items-center w-1/4">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs
                ${
                  index <= currentIndex
                    ? "bg-green-600 text-white"
                    : "bg-gray-300 text-gray-700"
                }`}
            >
              {index + 1}
            </div>
            <span
              className={`mt-2 ${
                index <= currentIndex ? "text-green-700" : "text-gray-500"
              }`}
            >
              {stage}
            </span>
          </div>
        ))}
      </div>
      <div className="relative w-full h-2 bg-gray-300 rounded-full">
        <div
          className="absolute h-2 bg-green-600 rounded-full transition-all duration-500"
          style={{
            width: `${((currentIndex + 1) / stages.length) * 100}%`,
          }}
        ></div>
      </div>
    </div>
  );
}
