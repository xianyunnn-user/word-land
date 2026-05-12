import { Lock, CheckCircle, ChevronRight } from 'lucide-react';
import { useState } from 'react';

interface IslandCardProps {
  id: string;
  name: string;
  image: string;
  isUnlocked: boolean;
  unlockCondition?: string;
  scale?: number;
  floatDelay?: number;
  onClick?: () => void;
}

export default function IslandCard({
  name,
  image,
  isUnlocked,
  unlockCondition,
  scale = 1,
  floatDelay = 0,
  onClick,
}: IslandCardProps) {
  const [isPressed, setIsPressed] = useState(false);

  return (
    <div
      className="relative flex flex-col items-center"
      style={{
        transform: `scale(${scale})`,
        animation: `float 3s ease-in-out infinite`,
        animationDelay: `${floatDelay}s`,
      }}
    >
      {/* Island Base (pseudo-3D pedestal) */}
      <div
        className="island-base relative w-40 h-10 rounded-[50%] mb-[-12px] z-0"
        style={{
          transform: 'rotateX(60deg)',
          transformOrigin: 'center bottom',
        }}
      />

      {/* Island Card */}
      <div
        className={`
          island-card relative z-10 w-36 rounded-2xl overflow-hidden cursor-pointer
          ${isUnlocked ? 'unlocked' : 'locked'}
        `}
        style={{
          background: isUnlocked ? 'rgba(15, 70, 120, 0.8)' : 'rgba(10, 50, 95, 0.8)',
          backdropFilter: 'blur(10px)',
          border: isUnlocked
            ? '1.5px solid rgba(78, 205, 196, 0.4)'
            : '1.5px solid rgba(30, 65, 100, 0.6)',
          transform: isPressed ? 'scale(0.95)' : undefined,
          transition: 'transform 0.2s ease, box-shadow 0.3s ease',
        }}
        onClick={() => {
          if (isUnlocked && onClick) onClick();
        }}
        onMouseDown={() => setIsPressed(true)}
        onMouseUp={() => setIsPressed(false)}
        onMouseLeave={() => setIsPressed(false)}
        onTouchStart={() => setIsPressed(true)}
        onTouchEnd={() => setIsPressed(false)}
      >
        {/* Card Image */}
        <div className="relative w-full aspect-[3/2] overflow-hidden">
          <img
            src={image}
            alt={name}
            className="w-full h-full object-cover"
            style={{
              filter: isUnlocked ? 'none' : 'grayscale(0.6) brightness(0.5)',
              transition: 'filter 0.3s ease',
            }}
            draggable={false}
          />

          {/* Locked overlay */}
          {!isUnlocked && (
            <div
              className="absolute inset-0 flex flex-col items-center justify-center"
              style={{ background: 'rgba(5, 35, 70, 0.55)' }}
            >
              <Lock
                size={28}
                className="text-gray-400 mb-1"
                style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.5))' }}
              />
              <span className="text-gray-400 text-[10px] font-medium">未解锁</span>
            </div>
          )}

          {/* Unlocked badge */}
          {isUnlocked && (
            <div
              className="absolute top-2 right-2 flex items-center gap-0.5 px-1.5 py-0.5 rounded-full"
              style={{
                background: 'rgba(78, 205, 196, 0.25)',
                backdropFilter: 'blur(4px)',
              }}
            >
              <CheckCircle size={10} className="text-[#4ECDC4]" />
              <span className="text-[#4ECDC4] text-[9px] font-semibold">已解锁</span>
            </div>
          )}
        </div>

        {/* Card Footer */}
        <div className="px-3 py-2">
          <h3
            className="text-white font-bold text-sm text-center"
            style={{ textShadow: '0 1px 2px rgba(0,0,0,0.5)' }}
          >
            {name}
          </h3>
          {!isUnlocked && unlockCondition && (
            <p className="text-[#A3B8CC] text-[10px] text-center mt-0.5 leading-tight">
              {unlockCondition}
            </p>
          )}
          {isUnlocked && (
            <div className="flex items-center justify-center gap-0.5 mt-1.5">
              <span
                className="text-[#4ECDC4] text-[10px] font-semibold"
              >
                开始学习
              </span>
              <ChevronRight size={10} className="text-[#4ECDC4]" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
