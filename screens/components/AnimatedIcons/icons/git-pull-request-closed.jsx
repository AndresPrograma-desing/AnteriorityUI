// Source: lucide-animated (git-pull-request-closed) — MIT License (ver ../NOTICE)
"use client";
import { motion, useAnimation } from "motion/react";
import { forwardRef, useCallback, useImperativeHandle, useRef } from "react";
import { cn } from "../utils";
const DURATION = 0.3;
const CALCULATE_DELAY = (i) => {
  if (i === 0) return 0.1;
  return i * DURATION + 0.1;
};
const GitPullRequestClosedIcon = forwardRef(({ onMouseEnter, onMouseLeave, className, size = 28, ...props }, ref) => {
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
        <motion.circle
    animate={controls}
    cx="6"
    cy="6"
    r="3"
    transition={{
      duration: DURATION,
      delay: CALCULATE_DELAY(0),
      opacity: { delay: CALCULATE_DELAY(0) }
    }}
    variants={{
      normal: { pathLength: 1, opacity: 1, transition: { delay: 0 } },
      animate: {
        pathLength: [0, 1],
        opacity: [0, 1]
      }
    }}
  />

        <motion.path
    animate={controls}
    d="M6 9v12"
    transition={{
      duration: DURATION,
      delay: CALCULATE_DELAY(1),
      opacity: { delay: CALCULATE_DELAY(1) }
    }}
    variants={{
      normal: {
        pathLength: 1,
        pathOffset: 0,
        opacity: 1,
        transition: { delay: 0 }
      },
      animate: {
        pathLength: [0, 1],
        opacity: [0, 1],
        pathOffset: [1, 0]
      }
    }}
  />

        <motion.path
    animate={controls}
    d="m21 3-6 6"
    transition={{
      duration: DURATION,
      delay: CALCULATE_DELAY(2),
      opacity: { delay: CALCULATE_DELAY(2) }
    }}
    variants={{
      normal: { opacity: 1, transition: { delay: 0 } },
      animate: { opacity: [0, 1] }
    }}
  />

        <motion.path
    animate={controls}
    d="m21 9-6-6"
    transition={{
      duration: DURATION,
      delay: CALCULATE_DELAY(2),
      opacity: { delay: CALCULATE_DELAY(2) }
    }}
    variants={{
      normal: { opacity: 1, transition: { delay: 0 } },
      animate: { opacity: [0, 1] }
    }}
  />

        <motion.path
    animate={controls}
    d="M18 11.5V15"
    transition={{
      duration: DURATION,
      delay: CALCULATE_DELAY(3),
      opacity: { delay: CALCULATE_DELAY(3) }
    }}
    variants={{
      normal: {
        pathLength: 1,
        pathOffset: 0,
        opacity: 1,
        transition: { delay: 0 }
      },
      animate: {
        pathLength: [0, 1],
        opacity: [0, 1],
        pathOffset: [1, 0]
      }
    }}
  />

        <motion.circle
    animate={controls}
    cx="18"
    cy="18"
    r="3"
    transition={{
      duration: DURATION,
      delay: CALCULATE_DELAY(4),
      opacity: { delay: CALCULATE_DELAY(4) }
    }}
    variants={{
      normal: { pathLength: 1, opacity: 1, transition: { delay: 0 } },
      animate: {
        pathLength: [0, 1],
        opacity: [0, 1]
      }
    }}
  />
      </svg>
    </div>;
});
GitPullRequestClosedIcon.displayName = "GitPullRequestClosedIcon";
export {
  GitPullRequestClosedIcon
};
