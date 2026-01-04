import { useState } from "react";
import { Heart } from "lucide-react";
import { motion } from "motion/react";

interface GlassButtonMobileProps {
  onClick: () => void;
}

export function GlassButtonMobile({ onClick }: GlassButtonMobileProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [isTouched, setIsTouched] = useState(false);

  // Generate hearts for mobile (fewer hearts for better performance)
  const hearts = Array.from({ length: 12 }, (_, i) => ({
    id: i,
    angle: (i * 360) / 12,
    distance: 80, // Smaller distance for mobile
    delay: i * 0.05,
  }));

  const handleTouchStart = () => {
    setIsTouched(true);
  };

  const handleTouchEnd = () => {
    setIsTouched(false);
  };

  return (
    <div className="relative flex items-center justify-center min-h-screen w-full px-4">
      {/* Background Image - Mobile optimized */}
      <div 
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: 'url("https://images.unsplash.com/photo-1557672172-298e090bd0f1?w=800&q=80")',
        }}
      >
        {/* Gradient overlay */}
        <div 
          className="absolute inset-0"
          style={{
            background: 'linear-gradient(135deg, rgba(236, 72, 153, 0.3), rgba(59, 130, 246, 0.3), rgba(168, 85, 247, 0.3))',
          }}
        />
      </div>

      {/* Button container with hearts */}
      <div className="relative z-10">
        {/* Rotating hearts container */}
        <motion.div
          className="absolute inset-0 pointer-events-none"
          animate={{
            rotate: isHovered || isTouched ? 360 : 0,
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "linear",
          }}
        >
          {(isHovered || isTouched) && hearts.map((heart) => (
            <motion.div
              key={heart.id}
              className="absolute top-1/2 left-1/2"
              initial={{ opacity: 0, scale: 0 }}
              animate={{
                opacity: [0, 1, 1, 0],
                scale: [0, 1, 1, 0.8],
                x: [
                  0,
                  Math.cos((heart.angle * Math.PI) / 180) * heart.distance,
                ],
                y: [
                  0,
                  Math.sin((heart.angle * Math.PI) / 180) * heart.distance,
                ],
                rotate: [0, heart.angle],
              }}
              transition={{
                duration: 2,
                delay: heart.delay,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <motion.div
                animate={{
                  scale: [1, 1.2, 1],
                  opacity: [0.6, 1, 0.6],
                }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              >
                <Heart
                  className="w-5 h-5 text-pink-400 fill-pink-400"
                  style={{
                    filter: "drop-shadow(0 0 8px rgba(236, 72, 153, 0.8))",
                  }}
                />
              </motion.div>
            </motion.div>
          ))}
        </motion.div>

        {/* Glass Button - Mobile optimized */}
        <motion.button
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          onClick={onClick}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="relative overflow-hidden rounded-3xl px-10 py-5 text-lg font-semibold text-white shadow-2xl transition-all duration-300"
          style={{
            background: "rgba(255, 255, 255, 0.1)",
            backdropFilter: "blur(20px)",
            WebkitBackdropFilter: "blur(20px)",
            border: "2px solid rgba(255, 255, 255, 0.3)",
            boxShadow: `
              0 8px 32px rgba(0, 0, 0, 0.2),
              inset 0 1px 0 rgba(255, 255, 255, 0.5),
              inset 0 -1px 0 rgba(0, 0, 0, 0.2)
            `,
          }}
        >
          {/* Gradient overlay */}
          <div
            className="absolute inset-0 opacity-30"
            style={{
              background:
                "linear-gradient(135deg, rgba(255, 255, 255, 0.4), rgba(255, 255, 255, 0.1))",
            }}
          />

          {/* Button text */}
          <span className="relative z-10 flex items-center gap-2">
            <Heart className="w-5 h-5 fill-white" />
            deep love
          </span>

          {/* Hover glow effect */}
          {(isHovered || isTouched) && (
            <motion.div
              className="absolute inset-0"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{
                background:
                  "radial-gradient(circle at center, rgba(255, 255, 255, 0.3), transparent 70%)",
              }}
            />
          )}
        </motion.button>
      </div>
    </div>
  );
}
