import { Metadata } from "next";
import Schedule from "@/app/components/homecards/Schedule";

export const metadata: Metadata = {
  title: "Anime Schedule",
  description: "View the estimated anime release schedule. Find out when your favorite anime episodes air.",
};

export default function SchedulePage() {
  return (
    <div className="min-h-screen bg-[#0d0d0f]">
      <main className="max-w-[1400px] mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white">Estimated Schedule</h1>
          <p className="text-sm text-[#aaaaaa] mt-1">
            Find out when your favorite anime episodes are airing
          </p>
        </div>
        <Schedule />
      </main>
    </div>
  );
}
