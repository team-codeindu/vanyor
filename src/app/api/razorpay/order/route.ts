import { NextResponse } from "next/server";
import Razorpay from "razorpay";

// ✅ Define the expected request body type
interface RazorpayOrderRequest {
  amount: number;
  receipt: string;
}

// ✅ Route Handler
export async function POST(req: Request) {
  try {
    const { amount, receipt }: RazorpayOrderRequest = await req.json();

    // ✅ Validate amount
    if (typeof amount !== "number" || isNaN(amount)) {
      return NextResponse.json(
        { success: false, error: "Invalid amount value" },
        { status: 400 }
      );
    }

    // ✅ Validate receipt
    if (typeof receipt !== "string" || receipt.trim() === "") {
      return NextResponse.json(
        { success: false, error: "Invalid receipt value" },
        { status: 400 }
      );
    }

    // ✅ Initialize Razorpay instance
    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID ?? "",
      key_secret: process.env.RAZORPAY_KEY_SECRET ?? "",
    });

    // ✅ Create order options
    const options = {
      amount: Math.round(amount * 100), // paise me convert
      currency: "INR",
      receipt,
    };

    // ✅ Create order in Razorpay
    const order = await razorpay.orders.create(options);

    return NextResponse.json({ success: true, order });
  } catch (error: unknown) {
    console.error("Razorpay Order Error:", error);

    const message =
      error instanceof Error ? error.message : "Unknown error occurred";

    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
