import { NextResponse } from "next/server";
import crypto from "crypto";
import { supabase } from "@/lib/supabaseClient";

export async function POST(req) {
  try {
    const body = await req.json();
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      user_id,
      items,
      total_amount,
    } = body;

    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (!secret) {
      return NextResponse.json(
        { success: false, message: "Missing Razorpay secret key" },
        { status: 500 }
      );
    }

    // ✅ Generate expected signature and verify
    const generatedSignature = crypto
      .createHmac("sha256", secret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (generatedSignature !== razorpay_signature) {
      return NextResponse.json(
        { success: false, message: "Invalid Razorpay signature" },
        { status: 400 }
      );
    }

    // ✅ Insert verified order into Supabase
    const { error: insertError } = await supabase.from("orders").insert([
      {
        user_id,
        items,
        total_amount,
        payment_id: razorpay_payment_id,
        status: "Paid",
      },
    ]);

    if (insertError) {
      console.error("Supabase Insert Error:", insertError.message);
      return NextResponse.json(
        { success: false, message: insertError.message },
        { status: 500 }
      );
    }

    // ✅ Optionally clear user's cart after successful order
    const { error: cartError } = await supabase
      .from("cart")
      .delete()
      .eq("user_id", user_id);

    if (cartError) {
      console.warn("Cart clear warning:", cartError.message);
    }

    return NextResponse.json({
      success: true,
      message: "✅ Payment verified and order saved successfully",
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("Verify API Error:", message);
    return NextResponse.json(
      { success: false, message: "Server error: " + message },
      { status: 500 }
    );
  }
}
