"use client";

import { motion } from "framer-motion";

const blobs = [
  {
    className: "bg-blue-400/40 -top-40 -left-32 h-[32rem] w-[32rem]",
    blur: "blur-[100px]",
    animate: {
      x: [0, 96, -48, 0],
      y: [0, 64, 96, 0],
      scale: [1, 1.15, 0.95, 1],
    },
    duration: 18,
  },
  {
    className: "bg-indigo-300/40 top-1/3 -right-40 h-[36rem] w-[36rem]",
    blur: "blur-[110px]",
    animate: {
      x: [0, -128, 0],
      y: [0, -80, 0],
      scale: [1, 1.1, 1],
    },
    duration: 22,
  },
  {
    className: "bg-violet-300/30 -bottom-40 left-1/4 h-[30rem] w-[30rem]",
    blur: "blur-[100px]",
    animate: {
      x: [0, -80, 80, 0],
      y: [0, -96, -32, 0],
      scale: [1, 1.1, 0.9, 1],
    },
    duration: 26,
  },
] as const;

export function AuroraBackground() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden hidden md:block">
      {blobs.map((blob, i) => (
        <motion.div
          key={i}
          className={`absolute rounded-full ${blob.className} ${blob.blur}`}
          //@ts-expect-error Motion accepts the blob animation shape at runtime.
          animate={blob.animate}
          transition={{
            duration: blob.duration,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}
