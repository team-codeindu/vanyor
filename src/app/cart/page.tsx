"use client";

import { useEffect, useState, useCallback } from "react";
import Image from "next/image";
import { Trash2, Plus, Minus } from "lucide-react";
import { supabase } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Script from "next/script";

type ProductData = {
  id: number;
  name: string;
  price: number;
  img_url: string;
};

type CartDataItem = {
  id: string;
  product_id: number;
  quantity: number;
  products: ProductData | null;
};

type CartItem = {
  cart_id: string;
  product_id: number;
  name: string;
  price: number;
  img: string;
  qty: number;
};

export default function CartPage() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [razorpayReady, setRazorpayReady] = useState(false);
  const router = useRouter();

  // Load Razorpay safely
  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => setRazorpayReady(true);
    document.body.appendChild(script);
  }, []);

  const fetchCart = useCallback(async (uId: string) => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("cart")
        .select(
          `id, product_id, quantity, products:product_id (id, name, price, img_url)`
        )
        .eq("user_id", uId)
        .returns<CartDataItem[]>();

      if (error) throw error;

      const formatted = (data ?? [])
        .filter(
          (d): d is CartDataItem & { products: ProductData } => !!d.products
        )
        .map((d) => ({
          cart_id: d.id,
          product_id: d.product_id,
          name: d.products.name,
          price: d.products.price,
          img: d.products.img_url,
          qty: d.quantity,
        }));

      setCart(formatted);
    } catch (err) {
      console.error("Cart fetch error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.auth.getSession();
      const session = data?.session;
      if (session?.user?.id) {
        setUserId(session.user.id);
        await fetchCart(session.user.id);
      } else router.push("/login");
    })();
  }, [fetchCart, router]);

  const total = cart.reduce((a, b) => a + b.price * b.qty, 0);

  const handlePayment = async () => {
    if (!cart.length) return alert("Cart is empty!");
    if (!userId) return alert("Please log in!");
    if (!razorpayReady) return alert("Razorpay not loaded yet. Try again.");

    const receipt = `r_${userId.slice(0, 8)}_${Date.now()}`;

    const res = await fetch("/api/razorpay/order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount: total, receipt }),
    });

    const data = await res.json();
    if (!data.success) {
      alert("Failed to create Razorpay order.");
      return;
    }

    const options = {
      key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
      amount: data.order.amount,
      currency: data.order.currency,
      name: "Vanyor Private Limited",
      description: "Cart Checkout",
      order_id: data.order.id,
      handler: async (response: any) => {
        const verify = await fetch("/api/razorpay/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...response,
            user_id: userId,
            total_amount: total,
            cart_items: cart,
          }),
        });

        const result = await verify.json();
        if (result.success) {
          alert("✅ Payment Successful!");
          await supabase.from("cart").delete().eq("user_id", userId);
          router.push("/orders");
        } else alert("❌ Payment verification failed.");
      },
      theme: { color: "#2563eb" },
    };

    const rzp = new (window as any).Razorpay(options);
    rzp.open();
  };

  if (loading)
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50">
        <div className="animate-spin h-12 w-12 border-4 border-blue-600 border-t-transparent rounded-full"></div>
      </div>
    );

  if (!cart.length)
    return (
      <div className="flex flex-col bg-[#f3f1f1] items-center justify-center h-screen text-center px-6">
        <p className="text-gray-600 text-lg sm:text-xl mb-4">
          Your cart is empty.
        </p>
        <Link
          href="/"
          className="bg-blue-600 text-white px-6 py-2 rounded-md font-medium hover:bg-blue-700 transition"
        >
          Continue Shopping
        </Link>
      </div>
    );

  return (
    <main className="min-h-screen bg-gray-50 py-10 px-4 sm:px-8">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left side: Cart items */}
        <div className="lg:col-span-2 space-y-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-4">
            Your Cart ({cart.length})
          </h1>
          {cart.map((item) => (
            <div
              key={item.cart_id}
              className="flex flex-col sm:flex-row items-center sm:justify-between bg-white rounded-xl shadow p-4 sm:p-5"
            >
              <div className="flex items-center gap-4 w-full sm:w-auto">
                <div className="relative w-24 h-24 sm:w-20 sm:h-20">
                  <Image
                    src={item.img}
                    alt={item.name}
                    fill
                    className="rounded-lg object-cover"
                  />
                </div>
                <div>
                  <p className="text-gray-900 font-medium text-base sm:text-lg">
                    {item.name}
                  </p>
                  <p className="text-blue-600 font-semibold">
                    ₹{item.price.toLocaleString("en-IN")}
                  </p>
                  <p className="text-sm text-gray-500">
                    Total: ₹{(item.price * item.qty).toLocaleString("en-IN")}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end w-full mt-4 sm:mt-0 gap-3">
                <div className="flex items-center border rounded-lg px-2">
                  <button
                    onClick={() => {
                      if (item.qty > 1)
                        setCart((prev) =>
                          prev.map((i) =>
                            i.cart_id === item.cart_id
                              ? { ...i, qty: i.qty - 1 }
                              : i
                          )
                        );
                    }}
                    className="p-1 text-gray-700"
                  >
                    <Minus size={16} />
                  </button>
                  <span className="px-3 text-lg font-semibold text-gray-900">
                    {item.qty}
                  </span>
                  <button
                    onClick={() =>
                      setCart((prev) =>
                        prev.map((i) =>
                          i.cart_id === item.cart_id
                            ? { ...i, qty: i.qty + 1 }
                            : i
                        )
                      )
                    }
                    className="p-1 text-gray-700"
                  >
                    <Plus size={16} />
                  </button>
                </div>

                <button
                  onClick={() =>
                    setCart((prev) =>
                      prev.filter((i) => i.cart_id !== item.cart_id)
                    )
                  }
                  className="text-red-600 hover:text-red-800"
                >
                  <Trash2 size={20} />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Right side: Order Summary */}
        <div className="bg-white rounded-xl shadow-xl p-6 h-fit sticky top-20">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4 border-b pb-2">
            Order Summary
          </h2>
          <div className="flex justify-between mb-3 text-gray-700">
            <span>Subtotal</span>
            <span>₹{total.toLocaleString("en-IN")}</span>
          </div>
          <div className="flex justify-between mb-3 text-gray-700">
            <span>Shipping</span>
            <span className="text-green-600 font-medium">Free</span>
          </div>
          <hr className="my-3" />
          <div className="flex justify-between text-xl font-bold text-gray-900">
            <span>Total</span>
            <span>₹{total.toLocaleString("en-IN")}</span>
          </div>
          <button
            onClick={handlePayment}
            disabled={!razorpayReady}
            className="w-full mt-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
          >
            Proceed to Checkout
          </button>
        </div>
      </div>
    </main>
  );
}
