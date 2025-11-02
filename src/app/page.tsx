import { Suspense } from "react";
// Assuming your component is at app/Homepage.tsx or similar
import HomePageContent from "@/components/Homepage";

export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center h-screen w-screen bg-[#bdb8b8]">
          <div className="text-center">
            <div className="loader mb-4"></div>
            <p className="text-lg font-medium text-gray-800">
              Wait we are loading....
            </p>
          </div>
        </div>
      }
    >
      <HomePageContent />
    </Suspense>
  );
}
