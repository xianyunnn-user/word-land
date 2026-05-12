import { useEffect, useState } from 'react';
import { Star, RotateCcw, Home, PawPrint, Coins } from 'lucide-react';

interface GameResultProps {
  score: number;
  correctCount: number;
  totalQuestions: number;
  stars: number;
  coins: number;
  onRetry: () => void;
  onHome: () => void;
  onPet: () => void;
}

export default function GameResult({
  score,
  correctCount,
  totalQuestions,
  stars,
  coins,
  onRetry,
  onHome,
  onPet,
}: GameResultProps) {
  const [showContent, setShowContent] = useState(false);
  const [revealedStars, setRevealedStars] = useState(0);
  const [countScore, setCountScore] = useState(0);

  const accuracy = Math.round((correctCount / totalQuestions) * 100);

  useEffect(() => {
    // Stagger entrance animations
    const t1 = setTimeout(() => setShowContent(true), 100);

    // Reveal stars one by one
    const t2 = setTimeout(() => {
      const interval = setInterval(() => {
        setRevealedStars((prev) => {
          if (prev >= stars) {
            clearInterval(interval);
            return stars;
          }
          return prev + 1;
        });
      }, 500);
    }, 600);

    // Score counter animation
    const t3 = setTimeout(() => {
      const duration = 1000;
      const steps = 30;
      const stepTime = duration / steps;
      const increment = score / steps;
      let current = 0;
      const interval = setInterval(() => {
        current += increment;
        if (current >= score) {
          setCountScore(score);
          clearInterval(interval);
        } else {
          setCountScore(Math.floor(current));
        }
      }, stepTime);
    }, 800);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [score, stars]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center px-4"
      style={{
        background: 'linear-gradient(180deg, rgba(10, 80, 140, 0.92) 0%, rgba(5, 40, 80, 0.96) 100%)',
        backdropFilter: 'blur(12px)',
      }}
    >
      <div
        className="w-full max-w-sm"
        style={{
          animation: showContent ? 'resultSlideUp 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) forwards' : 'none',
          opacity: showContent ? 1 : 0,
        }}
      >
        {/* Title */}
        <h2
          className="text-center text-2xl font-extrabold mb-6"
          style={{
            color: '#FFFFFF',
            textShadow: '0 2px 12px rgba(255, 204, 0, 0.3)',
            fontFamily: 'Nunito, Quicksand, sans-serif',
          }}
        >
          {correctCount === totalQuestions ? '太棒了！全对！' : correctCount >= totalQuestions / 2 ? '做得好！' : '继续加油！'}
        </h2>

        {/* Stars */}
        <div className="flex items-center justify-center gap-3 mb-6">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="relative"
              style={{
                animation: revealedStars >= i
                  ? 'starReveal 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) forwards'
                  : 'none',
                opacity: revealedStars >= i ? 1 : 0.3,
                transform: revealedStars >= i ? 'scale(1)' : 'scale(0.5)',
              }}
            >
              <Star
                size={48}
                className={revealedStars >= i ? 'fill-yellow-400 text-yellow-400' : 'text-gray-500'}
                style={{
                  filter: revealedStars >= i
                    ? 'drop-shadow(0 0 12px rgba(255, 204, 0, 0.6))'
                    : 'none',
                }}
              />
            </div>
          ))}
        </div>

        {/* Score Card */}
        <div
          className="rounded-3xl p-5 mb-5"
          style={{
            background: 'rgba(255, 255, 255, 0.06)',
            border: '1.5px solid rgba(255, 255, 255, 0.1)',
            backdropFilter: 'blur(10px)',
          }}
        >
          <div className="text-center mb-4">
            <span
              className="text-5xl font-extrabold"
              style={{
                color: '#FFCC00',
                textShadow: '0 2px 10px rgba(255, 204, 0, 0.3)',
                fontFamily: 'Nunito, Quicksand, sans-serif',
              }}
            >
              {countScore}
            </span>
            <span className="text-white/50 text-sm ml-1">分</span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div
              className="text-center py-2.5 rounded-2xl"
              style={{ background: 'rgba(255, 255, 255, 0.05)' }}
            >
              <p className="text-white/50 text-[11px] mb-0.5">正确率</p>
              <p className="text-white font-bold text-lg">{accuracy}%</p>
            </div>
            <div
              className="text-center py-2.5 rounded-2xl"
              style={{ background: 'rgba(255, 255, 255, 0.05)' }}
            >
              <p className="text-white/50 text-[11px] mb-0.5">答对</p>
              <p className="text-white font-bold text-lg">
                {correctCount}/{totalQuestions}
              </p>
            </div>
          </div>

          {/* Rewards */}
          <div
            className="flex items-center justify-center gap-4 mt-4 pt-4"
            style={{ borderTop: '1px solid rgba(255, 255, 255, 0.08)' }}
          >
            <div className="flex items-center gap-1.5">
              <Coins size={16} className="text-yellow-400" />
              <span className="text-yellow-400 font-bold text-sm">+{coins} 金币</span>
            </div>
            <div className="flex items-center gap-1.5">
              <PawPrint size={16} className="text-[#4ECDC4]" />
              <span className="text-[#4ECDC4] font-bold text-sm">+1 宠物食物</span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-2.5">
          {/* Retry Button */}
          <button
            className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl cursor-pointer active:scale-98 transition-transform"
            style={{
              background: 'linear-gradient(135deg, #4ECDC4 0%, #2EB5AC 100%)',
              boxShadow: '0 4px 16px rgba(78, 205, 196, 0.35)',
            }}
            onClick={onRetry}
          >
            <RotateCcw size={16} className="text-white" />
            <span className="text-white font-bold">再来一次</span>
          </button>

          <div className="flex gap-2.5">
            {/* Feed Pet Button */}
            <button
              className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl cursor-pointer active:scale-98 transition-transform"
              style={{
                background: 'rgba(255, 204, 0, 0.15)',
                border: '1.5px solid rgba(255, 204, 0, 0.3)',
              }}
              onClick={onPet}
            >
              <PawPrint size={14} className="text-yellow-400" />
              <span className="text-yellow-400 font-semibold text-sm">喂养宠物</span>
            </button>

            {/* Home Button */}
            <button
              className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl cursor-pointer active:scale-98 transition-transform"
              style={{
                background: 'rgba(255, 255, 255, 0.08)',
                border: '1.5px solid rgba(255, 255, 255, 0.12)',
              }}
              onClick={onHome}
            >
              <Home size={14} className="text-white/70" />
              <span className="text-white/70 font-semibold text-sm">返回首页</span>
            </button>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes resultSlideUp {
          from {
            opacity: 0;
            transform: translateY(30px) scale(0.95);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        @keyframes starReveal {
          from {
            transform: scale(0) rotate(-30deg);
            opacity: 0;
          }
          to {
            transform: scale(1) rotate(0deg);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
}
