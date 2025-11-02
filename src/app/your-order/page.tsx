// "use client";

// import { useSearchParams } from "next/navigation";
// import { useEffect, useState } from "react";
// import { supabase } from "@/lib/supabaseClient";
// import { Loader2, Download } from "lucide-react";

// interface OrderSlip {
//   slip_url: string;
//   order_id: number;
//   slip_code: string;
// }
// interface Profile {
//   full_name: string | null;
//   phone: string | null;
//   email: string | null;
//   city?: string | null;
//   state?: string | null;
//   pincode?: string | null;
//   house_no?: string | null;
//   building_name?: string | null;
//   road_name?: string | null;
//   area?: string | null;
// }
// interface Order {
//   id: number;
//   total_amount: number;
//   status: string;
//   created_at: string;
//   payment_id: string | null;
//   profile?: Profile;
//   slip?: OrderSlip;
// }

// export default function YourOrderPage() {
//   const params = useSearchParams();
//   const slipCode = params.get("slip_code"); // 👈 URL se slip_code le raha hai
//   const [order, setOrder] = useState<Order | null>(null);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     const fetchOrderBySlip = async () => {
//       if (!slipCode) return;
//       setLoading(true);

//       // 🔹 1. slip_code se slip record fetch karo
//       const { data: slipData, error: slipError } = await supabase
//         .from("order_slips")
//         .select("*")
//         .eq("slip_code", slipCode)
//         .single();

//       if (slipError || !slipData) {
//         console.error(slipError);
//         setOrder(null);
//         setLoading(false);
//         return;
//       }

//       // 🔹 2. slip ke order_id se order fetch karo
//       const { data: orderData, error: orderError } = await supabase
//         .from("orders")
//         .select("*")
//         .eq("id", slipData.order_id)
//         .single();

//       if (orderError || !orderData) {
//         console.error(orderError);
//         setOrder(null);
//         setLoading(false);
//         return;
//       }

//       // 🔹 3. order ke user_id se profile fetch karo
//       const { data: profileData, error: profileError } = await supabase
//         .from("profiles")
//         .select("*")
//         .eq("id", orderData.user_id)
//         .single();

//       if (profileError) console.error(profileError);

//       // 🔹 4. Combine all data
//       setOrder({ ...orderData, profile: profileData, slip: slipData });
//       setLoading(false);
//     };

//     fetchOrderBySlip();
//   }, [slipCode]);

//   // 🔸 Loader
//   if (loading)
//     return (
//       <div className="flex justify-center items-center h-screen">
//         <Loader2 className="w-10 h-10 text-gray-500 animate-spin" />
//       </div>
//     );

//   // 🔸 If no data
//   if (!order)
//     return (
//       <div className="text-center mt-20 text-gray-600 text-lg">
//         ❌ Slip not found or invalid code.
//       </div>
//     );

//   const p = order.profile;

//   return (
//     <div className="min-h-screen flex flex-col items-center justify-center bg-[#fffdf5] px-4">
//       <div className="bg-white shadow-lg rounded-2xl p-8 max-w-lg w-full border">
//         <h1 className="text-2xl font-bold text-center mb-4">
//           🧾 Your Order Summary
//         </h1>

//         <div className="space-y-2 text-gray-700">
//           <p><strong>Slip Code:</strong> {order.slip?.slip_code}</p>
//           <p><strong>Order ID:</strong> {order.id}</p>
//           <p><strong>Name:</strong> {p?.full_name}</p>
//           <p><strong>Email:</strong> {p?.email}</p>
//           <p><strong>Phone:</strong> {p?.phone}</p>
//           <p>
//             <strong>Address:</strong>{" "}
//             {[p?.house_no, p?.building_name, p?.road_name, p?.area, p?.city, p?.state, p?.pincode]
//               .filter(Boolean)
//               .join(", ")}
//           </p>
//           <p><strong>Total:</strong> ₹{order.total_amount}</p>
//           <p><strong>Status:</strong> {order.status}</p>
//           <p><strong>Date:</strong> {new Date(order.created_at).toLocaleString()}</p>
//         </div>

//         {order.slip?.slip_url && (
//           <div className="mt-6 text-center">
//             <a
//               href={order.slip.slip_url}
//               target="_blank"
//               rel="noopener noreferrer"
//               className="inline-flex items-center gap-2 px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
//             >
//               <Download className="w-5 h-5" /> Download Slip
//             </a>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }


export default function YourOrderPage() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <h1 className="text-2xl font-bold">Your Order Page</h1>
    </div>
  );
}