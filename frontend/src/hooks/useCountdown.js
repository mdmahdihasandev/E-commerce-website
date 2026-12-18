import { useEffect, useState } from "react";

const ZERO_TIME_LEFT = { total: 0, days: 0, hours: 0, minutes: 0, seconds: 0 };

const getTimeLeft = (targetDate) => {
  const difference = Math.max(
    new Date(targetDate).getTime() - Date.now(),
    0
  );

  return {
    total: difference,
    days: Math.floor(difference / (1000 * 60 * 60 * 24)),
    hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((difference / (1000 * 60)) % 60),
    seconds: Math.floor((difference / 1000) % 60),
  };
};

const useCountdown = (targetDate) => {
  const [timeLeft, setTimeLeft] = useState(ZERO_TIME_LEFT);

  useEffect(() => {
    const tick = () => setTimeLeft(getTimeLeft(targetDate));

    const interval = setInterval(tick, 1000);
    const initial = setTimeout(tick, 0);

    return () => {
      clearInterval(interval);
      clearTimeout(initial);
    };
  }, [targetDate]);

  return timeLeft;
};

export default useCountdown;
