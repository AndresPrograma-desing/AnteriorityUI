// Source: lucide-animated (gallery-horizontal-end) — MIT License (ver ../NOTICE)
"use client";
import { motion, useAnimation } from "motion/react";
import { forwardRef, useCallback, useImperativeHandle, useRef } from "react";
import { cn } from "../utils";
const PATH_VARIANTS = {
  normal: {
    translateX: 0,
    opacity: 1,
    transition: {
      type: "tween",
      stiffness: 200,
      damping: 13
    }
  },
  animate: (i) => ({
    translateX: [2 * i, 0],
    opacity: [0, 1],
    transition: {
      delay: 0.25 * (2 - i),
      type: "tween",
      stiffness: 200,
      damping: 13
    }
  })
};
const GalleryHorizontalEndIcon = forwardRef(({ onMouseEnter, onMouseLeave, className, size = 28, ...props }, ref) => {
  const controls = useAnimation();
  const isControlledRef = useRef(false);
  useImperativeHandle(ref, () => {
    isControlledRef.current = true;
    return {
      startAnimation: () => controls.start("animate"),
      stopAnimation: () => controls.start("normal")
    };
  });
  const handleMouseEnter = useCallback(
    (e) => {
      if (isControlledRef.current) {
        onMouseEnter?.(e);
      } else {
        controls.start("animate");
      }
    },
    [controls, onMouseEnter]
  );
  const handleMouseLeave = useCallback(
    (e) => {
      if (isControlledRef.current) {
        onMouseLeave?.(e);
      } else {
        controls.start("normal");
      }
    },
    [controls, onMouseLeave]
  );
  return <div
    className={cn(className)}
    onMouseEnter={handleMouseEnter}
    onMouseLeave={handleMouseLeave}
    {...props}
  >
      <svg
    fill="none"
    height={size}
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth="2"
    viewBox="0 0 24 24"
    width={size}
    xmlns="http://www.w3.org/2000/svg"
  >
        <motion.path
    animate={controls}
    custom={2}
    d="M6 5v14"
    variants={PATH_VARIANTS}
  />
        <motion.path
    animate={controls}
    custom={1}
    d="M2 7v10"
    variants={PATH_VARIANTS}
  />
        <rect height="18" rx="2" width="12" x="10" y="3" />
      </svg>
    </div>;
});
GalleryHorizontalEndIcon.displayName = "GalleryHorizontalEndIcon";
export {
  GalleryHorizontalEndIcon
};
