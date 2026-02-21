"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

interface TimeUnit {
  value: number;
  label: string;
}

interface CountdownTimerProps {
  endDate: Date | string;
  onExpire?: () => void;
  size?: "sm" | "md" | "lg";
  labels?: {
    days?: string;
    hours?: string;
    minutes?: string;
    seconds?: string;
  };
  className?: string;
}

function calculateTimeLeft(endDate: Date): TimeUnit[] {
  const now = new Date().getTime();
  const end = endDate.getTime();
  const diff = Math.max(0, end - now);

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diff % (1000 * 60)) / 1000);

  return [
    { value: days, label: "days" },
    { value: hours, label: "hours" },
    { value: minutes, label: "minutes" },
    { value: seconds, label: "seconds" },
  ];
}

const digitVariants = {
  initial: { y: -20, opacity: 0 },
  animate: { y: 0, opacity: 1 },
  exit: { y: 20, opacity: 0 },
};

interface TimeDigitProps {
  value: number;
  label: string;
  size: "sm" | "md" | "lg";
}

const TimeDigit: React.FC<TimeDigitProps> = ({ value, label, size }) => {
  const displayValue = value.toString().padStart(2, "0");

  const sizeClasses = {
    sm: {
      container: "min-w-[40px] p-2",
      digit: "text-lg font-bold",
      label: "text-[10px]",
    },
    md: {
      container: "min-w-[60px] p-3",
      digit: "text-2xl font-bold",
      label: "text-xs",
    },
    lg: {
      container: "min-w-[80px] p-4",
      digit: "text-4xl font-bold",
      label: "text-sm",
    },
  };

  const classes = sizeClasses[size];

  return (
    <div
      className={cn(
        "flex flex-col items-center bg-black/20 backdrop-blur-sm rounded-lg",
        classes.container
      )}
    >
      <AnimatePresence mode="popLayout">
        <motion.span
          key={displayValue}
          variants={digitVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          transition={{ duration: 0.2 }}
          className={cn("text-white tabular-nums", classes.digit)}
        >
          {displayValue}
        </motion.span>
      </AnimatePresence>
      <span className={cn("text-white/70 uppercase tracking-wider", classes.label)}>
        {label}
      </span>
    </div>
  );
};

export const CountdownTimer: React.FC<CountdownTimerProps> = ({
  endDate,
  onExpire,
  size = "md",
  labels = {},
  className,
}) => {
  const targetDate = React.useMemo(
    () => (typeof endDate === "string" ? new Date(endDate) : endDate),
    [endDate]
  );

  const [timeLeft, setTimeLeft] = React.useState<TimeUnit[]>(() =>
    calculateTimeLeft(targetDate)
  );
  const [hasExpired, setHasExpired] = React.useState(false);

  React.useEffect(() => {
    const timer = setInterval(() => {
      const newTimeLeft = calculateTimeLeft(targetDate);
      setTimeLeft(newTimeLeft);

      // Check if expired
      const totalTime = newTimeLeft.reduce((acc, unit) => acc + unit.value, 0);
      if (totalTime === 0 && !hasExpired) {
        setHasExpired(true);
        onExpire?.();
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [targetDate, onExpire, hasExpired]);

  const labelMap = {
    days: labels.days || "Days",
    hours: labels.hours || "Hrs",
    minutes: labels.minutes || "Min",
    seconds: labels.seconds || "Sec",
  };

  const separatorSize = {
    sm: "text-lg",
    md: "text-2xl",
    lg: "text-4xl",
  };

  return (
    <div className={cn("flex items-center gap-2", className)}>
      {timeLeft.map((unit, index) => (
        <React.Fragment key={unit.label}>
          <TimeDigit
            value={unit.value}
            label={labelMap[unit.label as keyof typeof labelMap]}
            size={size}
          />
          {index < timeLeft.length - 1 && (
            <span
              className={cn(
                "text-white font-bold",
                separatorSize[size]
              )}
            >
              :
            </span>
          )}
        </React.Fragment>
      ))}
    </div>
  );
};
