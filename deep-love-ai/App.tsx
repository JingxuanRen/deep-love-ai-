import { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Heart } from "lucide-react";
import imgMarcelStraussYWuDcnXjLkUnsplash1 from "figma:asset/555c0dbdf8e4d07301d5ff5c75b2888e8dd02850.png";
import { ChatInterface } from "./components/ChatInterface";
import AppMobile from "./AppMobile";
import { VersionSwitcher } from "./components/VersionSwitcher";

// Hook to detect mobile device
function useIsMobile() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  return isMobile;
}

function ButtonGlobal({ onNavigateToChat }: { onNavigateToChat: () => void }) {
  const [isHovered, setIsHovered] = useState(false);
  const [isActive, setIsActive] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const handleClick = () => {
    setIsActive(true);
    setIsTransitioning(true);
    // Show hearts animation for 1 second before navigating
    setTimeout(() => {
      onNavigateToChat();
    }, 1000);
  };

  // Generate cursor positions in concentric circles - with visual richness and performance
  const cursors = useMemo(() => {
    const cursors = [];
    // Increased circle radii to be further from the button
    const circles = [140, 180, 220, 260]; // Slightly bigger circles
    const cursorsPerCircle = [8, 12, 16, 20]; // Restored original cursor counts
    
    circles.forEach((radius, circleIndex) => {
      const count = cursorsPerCircle[circleIndex];
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * 2 * Math.PI;
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius;
        
        // Calculate rotation to point outward from button center (0, 0)
        const rotationOutward = Math.atan2(y, x) * (180 / Math.PI);
        
        // Main cursor
        cursors.push({
          id: `cursor-${circleIndex}-${i}`,
          finalX: x,
          finalY: y,
          delay: circleIndex * 0.01 + i * 0.002,
          rotation: rotationOutward,
          isTrail: false,
          opacity: 1,
          scale: 1
        });

        // Trail cursors (2 trailing elements for performance balance)
        for (let t = 1; t <= 2; t++) {
          cursors.push({
            id: `cursor-${circleIndex}-${i}-trail-${t}`,
            finalX: x,
            finalY: y,
            delay: circleIndex * 0.01 + i * 0.002 + t * 0.008,
            rotation: rotationOutward,
            isTrail: true,
            opacity: 1 - (t * 0.3),
            scale: 1 - (t * 0.2)
          });
        }
      }
    });
    
    return cursors;
  }, []);

  return (
    <div
      className="absolute backdrop-blur-md bg-white/90 border-2 border-white shadow-xl shadow-white/30 box-border content-stretch flex flex-row gap-0.5 items-center justify-center left-1/2 px-[22px] py-3 rounded-[38px] translate-x-[-50%] translate-y-[-50%] transition-all duration-300 hover:bg-white hover:border-white hover:shadow-2xl hover:shadow-white/50 hover:scale-105 active:scale-95 group overflow-visible z-20 will-change-transform cursor-pointer"
      data-name="Button-global"
      style={{ top: "calc(50% - 0.5px)" }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={handleClick}
    >
      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-white/20 via-white/10 to-transparent rounded-[38px]" />
      
      {/* Pulsing glow effect */}
      <motion.div
        className="absolute inset-0 rounded-[38px] opacity-0 will-change-transform"
        animate={(isHovered || isActive) ? {
          opacity: [0, 0.7, 0],
          scale: [1, 1.05, 1],
          boxShadow: [
            "0 0 0px rgba(255, 255, 255, 0)",
            "0 0 30px rgba(255, 255, 255, 0.8)",
            "0 0 0px rgba(255, 255, 255, 0)"
          ]
        } : {}}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      />
      
      {/* Inner depth shadow for 3D effect */}
      <div 
        className="absolute inset-0 rounded-[38px]"
        style={{
          boxShadow: 'inset 0 4px 12px rgba(0, 0, 0, 0.1), inset 0 -2px 8px rgba(255, 255, 255, 0.3)'
        }}
      />
      
      {/* Inner glow */}
      <div className="absolute inset-0 rounded-[38px] shadow-inner shadow-white/20" />
      
      {/* Flying Cursors - Visual richness with performance optimizations */}
      <AnimatePresence>
        {(isHovered || isActive) && (
          <motion.div
            className="absolute pointer-events-none will-change-transform z-10"
            style={{ 
              left: '50%', 
              top: 'calc(50% - 0.5px)',
              transform: 'translate(-50%, -50%)'
            }}
            animate={{
              rotate: -360
            }}
            transition={{
              duration: 20,
              repeat: Infinity,
              ease: "linear"
            }}
          >
            {cursors.map((cursor) => (
              <motion.div
                key={cursor.id}
                className="absolute pointer-events-none will-change-transform"
                initial={{
                  x: 0,
                  y: 0,
                  opacity: 0,
                  scale: 0
                }}
                animate={{
                  x: cursor.finalX,
                  y: cursor.finalY,
                  opacity: cursor.isTrail ? cursor.opacity : [1, 0.8, 1],
                  scale: cursor.isTrail ? cursor.scale : [1, 1.1, 1]
                }}
                exit={{
                  opacity: 0,
                  scale: 0,
                  transition: { duration: 0.03 }
                }}
                transition={{
                  duration: 0.08,
                  delay: cursor.delay + 0.02, // Add 0.02s delay to prevent initial flash
                  ease: "easeOut",
                  type: "spring",
                  damping: 25,
                  stiffness: 400,
                  opacity: {
                    duration: cursor.isTrail ? 0.08 : 2,
                    delay: cursor.delay + 0.02, // Apply delay to opacity as well
                    repeat: cursor.isTrail ? 0 : Infinity,
                    ease: "easeInOut"
                  },
                  scale: {
                    duration: cursor.isTrail ? 0.08 : 2,
                    repeat: cursor.isTrail ? 0 : Infinity,
                    ease: "easeInOut"
                  }
                }}
              >
                <Heart 
                  className="w-5 h-5 drop-shadow-lg" 
                  style={{ 
                    color: 'rgba(255, 255, 255, 0.9)',
                    fill: 'rgba(255, 255, 255, 0.9)',
                    filter: 'drop-shadow(0 0 10px rgba(255, 255, 255, 0.6))',
                    opacity: cursor.opacity,
                    transform: `scale(${cursor.scale}) rotate(${cursor.rotation}deg)`
                  }}
                />
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
      
      <div className="flex flex-col font-['Inter:Regular',_sans-serif] font-normal justify-center leading-[0] not-italic relative shrink-0 text-[#14b8a6] text-[20px] text-center text-nowrap tracking-[-0.7px] z-10 drop-shadow-lg">
        <p className="adjustLetterSpacing block leading-[1.4] whitespace-pre">
          deep love
        </p>
      </div>
    </div>
  );
}

export default function App() {
  const [showChat, setShowChat] = useState(false);
  const isMobileDevice = useIsMobile();
  const [forceVersion, setForceVersion] = useState<'desktop' | 'mobile' | null>(null);
  
  // Determine which version to show
  const showMobileVersion = forceVersion === 'mobile' || (forceVersion === null && isMobileDevice);
  const showDesktopVersion = forceVersion === 'desktop' || (forceVersion === null && !isMobileDevice);

  if (showChat) {
    return <ChatInterface />;
  }

  if (showMobileVersion) {
    return (
      <>
        <AppMobile />
        <VersionSwitcher 
          currentVersion="mobile" 
          onSwitch={(version) => setForceVersion(version)} 
        />
      </>
    );
  }

  return (
    <div className="bg-[#ffffff] relative size-full overflow-hidden">
      <div
        className="absolute bg-center bg-cover bg-no-repeat inset-0"
        data-name="marcel-strauss-Y-wuDcnXjLk-unsplash 1"
        style={{
          backgroundImage: `url('${imgMarcelStraussYWuDcnXjLkUnsplash1}')`,
        }}
      />
      {/* Teal/Cyan gradient overlay - full coverage */}
      <div 
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'linear-gradient(to bottom, rgba(20, 184, 166, 0.6) 0%, rgba(6, 182, 212, 0.5) 50%, rgba(34, 211, 238, 0.4) 100%)'
        }}
      />
      <ButtonGlobal onNavigateToChat={() => setShowChat(true)} />
      <VersionSwitcher 
        currentVersion="desktop" 
        onSwitch={(version) => setForceVersion(version)} 
      />
    </div>
  );
}