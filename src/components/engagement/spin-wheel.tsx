"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface Prize {
  label: string;
  value: string;
  color: string;
  probability: number;
}

interface SpinWheelProps {
  prizes: Prize[];
  onSpinEnd: (prize: Prize) => void;
  isSpinning: boolean;
  setIsSpinning: (spinning: boolean) => void;
  winningIndex: number | null;
}

export const SpinWheel: React.FC<SpinWheelProps> = ({
  prizes,
  onSpinEnd,
  isSpinning,
  setIsSpinning,
  winningIndex,
}) => {
  const [rotation, setRotation] = React.useState(0);
  const wheelRef = React.useRef<HTMLDivElement>(null);

  const segmentAngle = 360 / prizes.length;

  React.useEffect(() => {
    if (isSpinning && winningIndex !== null) {
      // Calculate the rotation needed to land on the winning segment
      // The wheel spins clockwise, and we want the pointer (at top) to point to the winning segment
      const baseSpins = 5; // Number of full rotations
      const segmentRotation = segmentAngle * winningIndex;
      // Offset to center the winning segment under the pointer
      const offset = segmentAngle / 2;
      const totalRotation = baseSpins * 360 + (360 - segmentRotation) - offset;

      setRotation((prev) => prev + totalRotation);

      // Wait for animation to complete
      const spinDuration = 5000;
      setTimeout(() => {
        setIsSpinning(false);
        onSpinEnd(prizes[winningIndex]);
      }, spinDuration);
    }
  }, [isSpinning, winningIndex, prizes, segmentAngle, onSpinEnd, setIsSpinning]);

  return (
    <div className="relative w-72 h-72 mx-auto">
      {/* Pointer */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1 z-10">
        <div className="w-0 h-0 border-x-[12px] border-x-transparent border-t-[20px] border-t-gold drop-shadow-md" />
      </div>

      {/* Wheel */}
      <motion.div
        ref={wheelRef}
        className="w-full h-full rounded-full shadow-xl overflow-hidden border-4 border-gold"
        style={{
          transform: `rotate(${rotation}deg)`,
        }}
        animate={{
          rotate: rotation,
        }}
        transition={{
          duration: isSpinning ? 5 : 0,
          ease: [0.2, 0.8, 0.3, 1],
        }}
      >
        <svg viewBox="0 0 100 100" className="w-full h-full">
          {prizes.map((prize, index) => {
            const startAngle = index * segmentAngle - 90;
            const endAngle = startAngle + segmentAngle;

            const startRad = (startAngle * Math.PI) / 180;
            const endRad = (endAngle * Math.PI) / 180;

            const x1 = 50 + 50 * Math.cos(startRad);
            const y1 = 50 + 50 * Math.sin(startRad);
            const x2 = 50 + 50 * Math.cos(endRad);
            const y2 = 50 + 50 * Math.sin(endRad);

            const largeArc = segmentAngle > 180 ? 1 : 0;

            const pathD = `M 50 50 L ${x1} ${y1} A 50 50 0 ${largeArc} 1 ${x2} ${y2} Z`;

            // Calculate text position
            const textAngle = startAngle + segmentAngle / 2;
            const textRad = (textAngle * Math.PI) / 180;
            const textX = 50 + 32 * Math.cos(textRad);
            const textY = 50 + 32 * Math.sin(textRad);

            return (
              <g key={index}>
                <path d={pathD} fill={prize.color} stroke="#fff" strokeWidth="0.5" />
                <text
                  x={textX}
                  y={textY}
                  fill="#fff"
                  fontSize="4"
                  fontWeight="bold"
                  textAnchor="middle"
                  dominantBaseline="middle"
                  transform={`rotate(${textAngle + 90}, ${textX}, ${textY})`}
                  className="drop-shadow-sm"
                >
                  {prize.label}
                </text>
              </g>
            );
          })}
        </svg>
      </motion.div>

      {/* Center circle */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 bg-gold rounded-full shadow-lg flex items-center justify-center">
        <span className="text-white font-bold text-xs">SPIN</span>
      </div>
    </div>
  );
};
