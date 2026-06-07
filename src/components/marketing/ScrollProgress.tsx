import { motion, useScroll, useSpring } from "framer-motion";

/**
 * Thin gradient reading-progress bar pinned to the very top of the viewport.
 * Pure micro-interaction — no layout impact.
 */
export const ScrollProgress = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <motion.div
      style={{ scaleX }}
      className="fixed top-0 left-0 right-0 z-[60] h-[3px] origin-left bg-gradient-to-r from-green-500 via-emerald-400 to-lime-400"
      aria-hidden="true"
    />
  );
};

export default ScrollProgress;
