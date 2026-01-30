import { useEffect, useState } from "react";

export function usePollTimer(
  durationSeconds: number | null,
  startedAt: string | null | undefined
) {
  const [remaining, setRemaining] = useState<number | null>(null);

  useEffect(() => {
    if (!durationSeconds || !startedAt) {
      setRemaining(null);
      return;
    }

    const startMs = new Date(startedAt).getTime();

    const update = () => {
      const now = Date.now();
      const elapsedSeconds = Math.floor((now - startMs) / 1000);
      const remainingSeconds = Math.max(durationSeconds - elapsedSeconds, 0);
      setRemaining(remainingSeconds);
    };

    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [durationSeconds, startedAt]);

  const isExpired = remaining !== null && remaining <= 0;

  return { remainingSeconds: remaining, isExpired };
}

