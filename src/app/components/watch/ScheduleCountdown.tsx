"use client";

import { useState, useEffect } from "react";
import { Clock, Rocket } from "lucide-react";
import { apiFetch } from "@/utils/api";

interface ScheduleCountdownProps {
  animeId: string;
}

interface ScheduleResponse {
  success: boolean;
  data: { time: string | null };
}

export default function ScheduleCountdown({ animeId }: ScheduleCountdownProps) {
  const [targetDate, setTargetDate] = useState<Date | null>(null);
  const [countdown, setCountdown] = useState("");
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    apiFetch<ScheduleResponse>(`/schedule/next/${animeId}`)
      .then((data) => {
        if (data.success && data.data?.time) {
          const date = new Date(data.data.time);
          if (!isNaN(date.getTime())) {
            setTargetDate(date);
            setVisible(true);
          }
        }
      })
      .catch(() => {});
  }, [animeId]);

  useEffect(() => {
    if (!targetDate) return;

    const update = () => {
      const now = new Date();
      const diff = targetDate.getTime() - now.getTime();
      if (diff <= 0) {
        setCountdown("The episode is available!");
        return;
      }
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);
      setCountdown(`${days}d ${hours}h ${minutes}m ${seconds}s`);
    };

    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [targetDate]);

  if (!visible) return null;

  return (
    <div className="mt-4 bg-[#2b2a3e] border border-[#ffbade]/20 rounded-lg px-4 py-3">
      <div className="flex items-center gap-2 text-sm">
        <Rocket className="w-4 h-4 text-[#ffbade] shrink-0" />
        <span className="text-[#aaaaaa]">
          Estimated next episode:{" "}
          <span className="text-white font-medium">
            {targetDate?.toLocaleString()}
          </span>
        </span>
        <span className="ml-auto flex items-center gap-1.5 text-[#ffbade] font-medium">
          <Clock className="w-3.5 h-3.5" />
          {countdown}
        </span>
      </div>
    </div>
  );
}
