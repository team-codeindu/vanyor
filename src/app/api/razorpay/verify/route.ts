import { NextResponse } from "next/server";
import crypto from "crypto";
import { supabase } from "@/lib/supabaseClient";

interface VerifyRequestBody {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
  user_id: string;
  total_amount: number;
  cart_items: unknown[];
}

export async function POST(req: Request) {
  try {
    const {
      razorpay_payment_id,
      razorpay_order_id,
      razorpay_signature,
      user_id,
      total_amount,
      cart_items,
    }: VerifyRequestBody = await req.json();

    // ✅ Ensure Razorpay secret key is defined
    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (!secret) {
      return NextResponse.json(
        { success: false, message: "Missing Razorpay secret key" },
        { status: 500 }
      );
    }

    // ✅ Generate expected signature
    const generatedSignature = crypto
      .createHmac("sha256", secret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    // ✅ Verify signature
    if (generatedSignature !== razorpay_signature) {
      return NextResponse.json(
        { success: false, message: "Invalid payment signature" },
        { status: 400 }
      );
    }

    // ✅ Save order to Supabase
    const { error: orderError } = await supabase.from("orders").insert([
      {
        user_id,
        items: cart_items,
        total_amount,
        payment_id: razorpay_payment_id,
        status: "Paid",
      },
    ]);

    if (orderError) {
      console.error("Supabase Insert Error:", orderError);
      return NextResponse.json(
        { success: false, message: orderError.message },
        { status: 500 }
      );
    }

    // ✅ Optional: Clear user’s cart after successful payment
    const { error: cartError } = await supabase
      .from("cart")
      .delete()
      .eq("user_id", user_id);

    if (cartError) {
      console.warn("Cart clear warning:", cartError.message);
    }

    return NextResponse.json({
      success: true,
      message: "Payment verified & order saved successfully",
    });
  } catch (error: unknown) {
    console.error("Payment Verify Error:", error);
    const message =
      error instanceof Error ? error.message : "Unknown server error";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
