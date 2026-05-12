import { useState, useEffect, useRef } from 'react';

const ENCOURAGEMENT_MESSAGES = [
  '今天也要加油学习哦！',
  '我们去冒险吧！',
  '你是最棒的探险家！',
  '记得每天来学习呀~',
  '我饿了，快去闯关吧！',
  '星星在闪闪发光呢！',
];

interface PetCompanionProps {
  hasNotification?: boolean;
}

export default function PetCompanion({ hasNotification = false }: PetCompanionProps) {
  const [showBubble, setShowBubble] = useState(false);
  const [message, setMessage] = useState('');
  const [isAnimating, setIsAnimating] = useState(false);
  const hideTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const petRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return () => {
      if (hideTimeoutRef.current) clearTimeout(hideTimeoutRef.current);
    };
  }, []);

  const handlePetClick = () => {
    if (isAnimating) return;
    setIsAnimating(true);

    // Pick random message
    const randomMsg = ENCOURAGEMENT_MESSAGES[Math.floor(Math.random() * ENCOURAGEMENT_MESSAGES.length)];
    setMessage(randomMsg);
    setShowBubble(true);

    // Pet bounce animation
    if (petRef.current) {
      petRef.current.style.animation = 'none';
      petRef.current.offsetHeight; // trigger reflow
      petRef.current.style.animation = 'petExcited 0.6s ease-out';
    }

    // Hide bubble after delay
    if (hideTimeoutRef.current) clearTimeout(hideTimeoutRef.current);
    hideTimeoutRef.current = setTimeout(() => {
      setShowBubble(false);
      setIsAnimating(false);
      if (petRef.current) {
        petRef.current.style.animation = 'petBounce 2s ease-in-out infinite';
      }
    }, 2500);
  };

  return (
    <div
      className="fixed bottom-24 right-4 z-40 page-enter stagger-4"
      style={{ animationDelay: '0.75s' }}
    >
      {/* Speech Bubble */}
      {showBubble && (
        <div
          className="absolute -top-16 right-2 transform translate-x-0"
          style={{
            animation: 'bubblePop 0.3s cubic-bezier(0.34, 1.56, 0.64, 1) forwards',
          }}
        >
          <div
            className="relative px-3 py-2 rounded-xl rounded-br-sm max-w-[160px]"
            style={{
              background: 'rgba(26, 31, 75, 0.95)',
              border: '1.5px solid rgba(78, 205, 196, 0.3)',
              backdropFilter: 'blur(10px)',
              boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
            }}
          >
            <p
              className="text-white text-xs font-medium leading-relaxed"
              style={{ textShadow: '0 1px 2px rgba(0,0,0,0.3)' }}
            >
              {message}
            </p>
          </div>
        </div>
      )}

      {/* Pet Container */}
      <div
        ref={petRef}
        className="relative cursor-pointer pet-bounce"
        style={{
          width: '90px',
          height: '90px',
          animation: 'petBounce 2s ease-in-out infinite',
        }}
        onClick={handlePetClick}
      >
        {/* Glow effect behind pet */}
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(78, 205, 196, 0.15) 0%, transparent 70%)',
            transform: 'scale(1.5)',
          }}
        />

        {/* Pet Image */}
        <img
          src="/assets/pet-cat.png"
          alt="宠物伙伴"
          className="w-full h-full object-contain relative z-10"
          style={{
            filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.3))',
            transition: 'transform 0.2s ease',
          }}
          draggable={false}
        />

        {/* Notification Badge */}
        {hasNotification && (
          <div
            className="absolute -top-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center z-20"
            style={{
              background: '#FF4444',
              boxShadow: '0 0 8px rgba(255, 68, 68, 0.5)',
              animation: 'pulse 1.5s ease-in-out infinite',
            }}
          >
            <span className="text-white text-[10px] font-bold">1</span>
          </div>
        )}
      </div>

      <style>{`
        @keyframes bubblePop {
          from {
            opacity: 0;
            transform: translateY(8px) scale(0.8);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes petExcited {
          0% { transform: translateY(0) scale(1); }
          25% { transform: translateY(-16px) scale(1.1); }
          50% { transform: translateY(0) scale(0.95); }
          75% { transform: translateY(-8px) scale(1.05); }
          100% { transform: translateY(0) scale(1); }
        }

        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.15); }
        }
      `}</style>
    </div>
  );
}
