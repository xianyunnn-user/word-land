import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router';
import { ArrowLeft, Star, Coins, Heart, Sparkles } from 'lucide-react';

type PetStage = 'baby' | 'teen' | 'adult';

interface FoodItem {
  id: string;
  name: string;
  image: string;
  growthPoints: number;
}

interface PetState {
  name: string;
  stage: PetStage;
  growthPoints: number;
  stageThreshold: number;
  foods: Record<string, number>;
}

const FOODS: FoodItem[] = [
  { id: 'apple', name: '苹果', image: '/assets/food/apple.png', growthPoints: 2 },
  { id: 'meat', name: '肉骨头', image: '/assets/food/meat.png', growthPoints: 3 },
  { id: 'carrot', name: '胡萝卜', image: '/assets/food/carrot.png', growthPoints: 2 },
];

const STAGE_NAMES: Record<PetStage, string> = {
  baby: '幼崽期',
  teen: '少年期',
  adult: '成熟期',
};

const STAGE_NEXT: Record<PetStage, PetStage | null> = {
  baby: 'teen',
  teen: 'adult',
  adult: null,
};

const STAGE_REQUIRED = 5; // Points needed to evolve per stage

function loadPetState(): PetState {
  try {
    const saved = localStorage.getItem('word_island_pet');
    if (saved) return JSON.parse(saved);
  } catch { /* ignore */ }
  return {
    name: '小橘子',
    stage: 'baby',
    growthPoints: 0,
    stageThreshold: STAGE_REQUIRED,
    foods: { apple: 3, meat: 1, carrot: 2 },
  };
}

function savePetState(state: PetState) {
  localStorage.setItem('word_island_pet', JSON.stringify(state));
}

export default function PetEstate() {
  const navigate = useNavigate();
  const [isLoaded, setIsLoaded] = useState(false);
  const [pet, setPet] = useState<PetState>(loadPetState);
  const [isEating, setIsEating] = useState(false);
  const [hearts, setHearts] = useState<{ id: number; x: number }[]>([]);
  const [showEvolve, setShowEvolve] = useState(false);
  const [petMessage, setPetMessage] = useState('');
  const heartIdRef = useRef(0);

  const userStars = 125;
  const userCoins = 36;

  useEffect(() => {
    const timer = setTimeout(() => setIsLoaded(true), 100);
    return () => clearTimeout(timer);
  }, []);

  // Save pet state on change
  useEffect(() => {
    savePetState(pet);
  }, [pet]);

  const spawnHearts = useCallback(() => {
    const newHearts = Array.from({ length: 5 }, () => ({
      id: heartIdRef.current++,
      x: 20 + Math.random() * 60,
    }));
    setHearts((prev) => [...prev, ...newHearts]);
    setTimeout(() => {
      setHearts((prev) => prev.filter((h) => !newHearts.find((nh) => nh.id === h.id)));
    }, 1500);
  }, []);

  const handleFeed = (food: FoodItem) => {
    if (isEating || pet.foods[food.id] <= 0) return;
    if (pet.stage === 'adult' && pet.growthPoints >= STAGE_REQUIRED) {
      setPetMessage('我已经长大啦！不用再喂啦~');
      setTimeout(() => setPetMessage(''), 2000);
      return;
    }

    setIsEating(true);

    // Deduct food
    setPet((prev) => ({
      ...prev,
      foods: { ...prev.foods, [food.id]: prev.foods[food.id] - 1 },
    }));

    // Show eating animation
    spawnHearts();

    // Add growth points after delay
    setTimeout(() => {
      setPet((prev) => {
        const newPoints = prev.growthPoints + food.growthPoints;

        // Check evolution
        if (newPoints >= prev.stageThreshold && prev.stage !== 'adult') {
          setTimeout(() => {
            setShowEvolve(true);
          }, 300);
          return {
            ...prev,
            growthPoints: newPoints,
          };
        }

        return {
          ...prev,
          growthPoints: Math.min(newPoints, prev.stageThreshold),
        };
      });

      // Play happy sound
      const synth = window.speechSynthesis;
      if (synth) {
        const utterance = new SpeechSynthesisUtterance('Yum!');
        utterance.lang = 'en-US';
        utterance.rate = 1.2;
        utterance.pitch = 1.5;
        synth.speak(utterance);
      }

      setTimeout(() => setIsEating(false), 500);
    }, 800);
  };

  const handleEvolve = () => {
    setPet((prev) => {
      const nextStage = STAGE_NEXT[prev.stage];
      if (!nextStage) return prev;
      return {
        ...prev,
        stage: nextStage,
        growthPoints: 0,
        stageThreshold: STAGE_REQUIRED,
      };
    });
    setShowEvolve(false);
    spawnHearts();
  };

  const progressPercent = Math.min((pet.growthPoints / pet.stageThreshold) * 100, 100);
  const canEvolve = pet.growthPoints >= pet.stageThreshold && pet.stage !== 'adult';
  const totalFood = Object.values(pet.foods).reduce((a, b) => a + b, 0);

  return (
    <div
      className="relative w-full h-screen overflow-hidden select-none"
      style={{
        opacity: isLoaded ? 1 : 0,
        transition: 'opacity 0.6s ease-out',
      }}
    >
      {/* Background */}
      <div
        className="absolute inset-0 z-0"
        style={{
          backgroundImage: 'url(/assets/pets/pet-bg.jpg)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          filter: 'brightness(0.95)',
        }}
      />
      <div
        className="absolute inset-0 z-[1]"
        style={{ background: 'linear-gradient(180deg, rgba(0, 30, 15, 0.2) 0%, rgba(0, 20, 10, 0.35) 100%)' }}
      />

      {/* Content */}
      <div className="relative z-10 w-full h-full flex flex-col">
        {/* Top Bar */}
        <div
          className="flex items-center justify-between px-4 pt-3 pb-2"
          style={{ background: 'linear-gradient(180deg, rgba(0, 30, 15, 0.55) 0%, transparent 100%)' }}
        >
          <button
            className="flex items-center gap-1.5 px-3 py-2 rounded-full cursor-pointer active:scale-95 transition-transform"
            style={{ background: 'rgba(255, 255, 255, 0.15)', backdropFilter: 'blur(8px)' }}
            onClick={() => navigate('/')}
          >
            <ArrowLeft size={14} className="text-white" />
            <span className="text-white text-xs">返回</span>
          </button>

          <h1 className="text-white font-bold text-base" style={{ textShadow: '0 1px 4px rgba(0,0,0,0.5)' }}>
            宠物庄园
          </h1>

          {/* Stars & Coins */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 px-2 py-1 rounded-full" style={{ background: 'rgba(0, 0, 0, 0.2)' }}>
              <Star size={12} className="fill-yellow-400 text-yellow-400" />
              <span className="text-yellow-400 text-xs font-bold">{userStars}</span>
            </div>
            <div className="flex items-center gap-1 px-2 py-1 rounded-full" style={{ background: 'rgba(0, 0, 0, 0.2)' }}>
              <Coins size={12} className="text-yellow-400" />
              <span className="text-yellow-400 text-xs font-bold">{userCoins}</span>
            </div>
          </div>
        </div>

        {/* Pet Display Area */}
        <div className="flex-1 flex flex-col items-center justify-center relative px-4">
          {/* Pet Info Card */}
          <div
            className="w-full max-w-xs rounded-3xl p-4 mb-4"
            style={{
              background: 'rgba(255, 255, 255, 0.9)',
              backdropFilter: 'blur(10px)',
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.15)',
            }}
          >
            {/* Pet Name & Stage */}
            <div className="text-center mb-3">
              <h2 className="text-xl font-extrabold text-gray-800">{pet.name}</h2>
              <div className="flex items-center justify-center gap-2 mt-1">
                <span
                  className="px-2.5 py-0.5 rounded-full text-xs font-semibold"
                  style={{
                    background: pet.stage === 'adult'
                      ? 'rgba(255, 204, 0, 0.15)'
                      : pet.stage === 'teen'
                      ? 'rgba(78, 205, 196, 0.15)'
                      : 'rgba(200, 150, 255, 0.15)',
                    color: pet.stage === 'adult'
                      ? '#B8860B'
                      : pet.stage === 'teen'
                      ? '#2A8B83'
                      : '#8B5AB8',
                  }}
                >
                  {STAGE_NAMES[pet.stage]}
                </span>
                {canEvolve && (
                  <span
                    className="px-2 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1"
                    style={{
                      background: 'linear-gradient(135deg, #FFCC00, #FFB800)',
                      color: '#1A1F4B',
                      animation: 'pulse 1.5s ease-in-out infinite',
                    }}
                  >
                    <Sparkles size={10} />
                    可进化！
                  </span>
                )}
              </div>
            </div>

            {/* Pet Image */}
            <div
              className="relative w-36 h-36 mx-auto mb-3 flex items-center justify-center"
              style={{
                animation: isEating ? 'petEat 0.6s ease-in-out' : 'petIdle 3s ease-in-out infinite',
              }}
            >
              <img
                src="/assets/pet-cat.png"
                alt={pet.name}
                className="w-full h-full object-contain"
                style={{
                  filter: 'drop-shadow(0 6px 12px rgba(0, 0, 0, 0.2))',
                  transition: 'transform 0.3s ease',
                }}
                draggable={false}
              />

              {/* Floating hearts */}
              {hearts.map((heart) => (
                <div
                  key={heart.id}
                  className="absolute"
                  style={{
                    left: `${heart.x}%`,
                    bottom: '60%',
                    animation: 'heartFloat 1.5s ease-out forwards',
                  }}
                >
                  <Heart size={16} className="text-red-400 fill-red-400" />
                </div>
              ))}
            </div>

            {/* Pet Message Bubble */}
            {petMessage && (
              <div
                className="text-center mb-2 px-3 py-1.5 rounded-xl mx-auto w-fit"
                style={{
                  background: 'rgba(78, 205, 196, 0.15)',
                  border: '1px solid rgba(78, 205, 196, 0.25)',
                  animation: 'messagePop 0.3s ease-out forwards',
                }}
              >
                <p className="text-sm text-gray-600">{petMessage}</p>
              </div>
            )}

            {/* Growth Progress */}
            <div className="mb-1">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-gray-500 text-xs font-medium">成长进度</span>
                <span className="text-gray-700 text-xs font-bold">
                  {pet.growthPoints}/{pet.stageThreshold}
                </span>
              </div>
              <div
                className="w-full h-3 rounded-full overflow-hidden"
                style={{ background: 'rgba(0, 0, 0, 0.06)' }}
              >
                <div
                  className="h-full rounded-full transition-all duration-700 ease-out"
                  style={{
                    width: `${progressPercent}%`,
                    background: canEvolve
                      ? 'linear-gradient(90deg, #FFCC00, #FFB800)'
                      : 'linear-gradient(90deg, #4ECDC4, #2EB5AC)',
                    boxShadow: canEvolve ? '0 0 10px rgba(255, 204, 0, 0.4)' : '0 0 8px rgba(78, 205, 196, 0.3)',
                  }}
                />
              </div>
            </div>
          </div>

          {/* Food Inventory */}
          <div
            className="w-full max-w-xs rounded-3xl p-4"
            style={{
              background: 'rgba(255, 255, 255, 0.9)',
              backdropFilter: 'blur(10px)',
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.15)',
            }}
          >
            <h3 className="text-gray-700 font-bold text-sm mb-3 text-center">
              食物背包
              {totalFood <= 0 && (
                <span className="text-gray-400 text-xs font-normal ml-1">（去打地鼠获取食物）</span>
              )}
            </h3>

            <div className="grid grid-cols-3 gap-3">
              {FOODS.map((food) => {
                const count = pet.foods[food.id] || 0;
                const canFeed = count > 0 && !isEating;

                return (
                  <button
                    key={food.id}
                    className="flex flex-col items-center gap-1.5 py-2.5 rounded-2xl cursor-pointer transition-all duration-200 active:scale-90"
                    style={{
                      background: canFeed ? 'rgba(78, 205, 196, 0.08)' : 'rgba(0, 0, 0, 0.03)',
                      border: canFeed ? '1.5px solid rgba(78, 205, 196, 0.25)' : '1.5px solid rgba(0, 0, 0, 0.06)',
                      opacity: count > 0 ? 1 : 0.4,
                    }}
                    onClick={() => canFeed && handleFeed(food)}
                    disabled={!canFeed}
                  >
                    <div className="relative w-12 h-12">
                      <img
                        src={food.image}
                        alt={food.name}
                        className="w-full h-full object-contain"
                        draggable={false}
                      />
                      {/* Count badge */}
                      <div
                        className="absolute -top-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center"
                        style={{ background: '#4ECDC4' }}
                      >
                        <span className="text-white text-[10px] font-bold">{count}</span>
                      </div>
                    </div>
                    <span className="text-gray-600 text-[11px] font-medium">{food.name}</span>
                    <span className="text-[#4ECDC4] text-[10px] font-semibold">+{food.growthPoints}成长</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Evolution Overlay */}
      {showEvolve && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center px-4"
          style={{ background: 'rgba(0, 0, 0, 0.6)', backdropFilter: 'blur(8px)' }}
        >
          <div
            className="w-full max-w-xs rounded-3xl p-6 text-center"
            style={{
              background: 'rgba(255, 255, 255, 0.98)',
              boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
              animation: 'evolvePop 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) forwards',
            }}
          >
            <div className="text-4xl mb-3" style={{ animation: 'sparkleSpin 1s ease-out forwards' }}>
              ✨🎉✨
            </div>
            <h3 className="text-xl font-extrabold text-gray-800 mb-2">
              进化时刻！
            </h3>
            <p className="text-gray-500 text-sm mb-4">
              {pet.name} 即将进化为 {STAGE_NAMES[STAGE_NEXT[pet.stage]!]}！
            </p>
            <div className="flex justify-center mb-5">
              <img
                src="/assets/pet-cat.png"
                alt="pet"
                className="w-24 h-24 object-contain"
                style={{
                  animation: 'evolveGlow 1.5s ease-in-out infinite',
                  filter: 'drop-shadow(0 0 20px rgba(255, 204, 0, 0.5))',
                }}
                draggable={false}
              />
            </div>
            <button
              className="w-full py-3.5 rounded-2xl cursor-pointer active:scale-98 transition-transform"
              style={{
                background: 'linear-gradient(135deg, #FFCC00 0%, #FFB800 100%)',
                boxShadow: '0 4px 20px rgba(255, 204, 0, 0.4)',
              }}
              onClick={handleEvolve}
            >
              <span className="text-[#1A1F4B] font-bold text-lg">确认进化！</span>
            </button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes petIdle {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-6px); }
        }
        @keyframes petEat {
          0% { transform: scale(1) translateY(0); }
          25% { transform: scale(1.1) translateY(-10px); }
          50% { transform: scale(0.95) translateY(0); }
          75% { transform: scale(1.05) translateY(-5px); }
          100% { transform: scale(1) translateY(0); }
        }
        @keyframes heartFloat {
          0% {
            opacity: 1;
            transform: translateY(0) scale(0.5);
          }
          100% {
            opacity: 0;
            transform: translateY(-60px) scale(1.2);
          }
        }
        @keyframes messagePop {
          from {
            opacity: 0;
            transform: translateY(8px) scale(0.95);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        @keyframes evolvePop {
          from {
            opacity: 0;
            transform: scale(0.8) translateY(20px);
          }
          to {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }
        @keyframes sparkleSpin {
          from {
            transform: scale(0) rotate(-30deg);
            opacity: 0;
          }
          to {
            transform: scale(1) rotate(0deg);
            opacity: 1;
          }
        }
        @keyframes evolveGlow {
          0%, 100% {
            filter: drop-shadow(0 0 15px rgba(255, 204, 0, 0.4));
            transform: scale(1);
          }
          50% {
            filter: drop-shadow(0 0 30px rgba(255, 204, 0, 0.7));
            transform: scale(1.08);
          }
        }
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }
      `}</style>
    </div>
  );
}
