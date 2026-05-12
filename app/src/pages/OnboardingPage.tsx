import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router';
import { ArrowRight, User, Sparkles } from 'lucide-react';

type OnboardingStep = 'welcome' | 'nickname' | 'greeting';

export default function OnboardingPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState<OnboardingStep>('welcome');
  const [nickname, setNickname] = useState('');
  const [isLoaded, setIsLoaded] = useState(false);

  const synthRef = useRef<SpeechSynthesis | null>(null);

  useEffect(() => {
    synthRef.current = window.speechSynthesis;
    const timer = setTimeout(() => setIsLoaded(true), 100);
    return () => clearTimeout(timer);
  }, []);

  // Auto-play welcome voice on welcome step
  useEffect(() => {
    if (step === 'welcome' && synthRef.current) {
      const timer = setTimeout(() => {
        const utterance = new SpeechSynthesisUtterance("Hi, I'm your learning buddy. Let's learn English together!");
        utterance.lang = 'en-US';
        utterance.rate = 0.85;
        utterance.pitch = 1.2;
        synthRef.current?.speak(utterance);
      }, 600);
      return () => clearTimeout(timer);
    }
  }, [step]);

  // Auto-play greeting voice
  useEffect(() => {
    if (step === 'greeting' && nickname && synthRef.current) {
      const timer = setTimeout(() => {
        const utterance = new SpeechSynthesisUtterance(`Hello, ${nickname}!`);
        utterance.lang = 'en-US';
        utterance.rate = 0.8;
        utterance.pitch = 1.15;
        synthRef.current?.speak(utterance);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [step, nickname]);

  const handleStart = () => {
    setStep('nickname');
  };

  const handleConfirmNickname = () => {
    const name = nickname.trim() || '小探险家';
    setNickname(name);
    localStorage.setItem('word_island_nickname', name);
    localStorage.setItem('word_island_visited', 'true');
    setStep('greeting');
  };

  const handleEnterApp = () => {
    navigate('/');
  };

  // Welcome Step
  if (step === 'welcome') {
    return (
      <div
        className="relative w-full h-screen overflow-hidden flex flex-col items-center justify-center px-6"
        style={{
          background: 'linear-gradient(180deg, #87CEEB 0%, #4DAEE8 40%, #2A8BCF 100%)',
          opacity: isLoaded ? 1 : 0,
          transition: 'opacity 0.8s ease-out',
        }}
      >
        {/* Floating clouds */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div
            className="absolute w-28 h-14 rounded-full"
            style={{
              background: 'rgba(255,255,255,0.25)',
              top: '10%',
              left: '-5%',
              animation: 'cloudDrift 25s linear infinite',
            }}
          />
          <div
            className="absolute w-20 h-10 rounded-full"
            style={{
              background: 'rgba(255,255,255,0.2)',
              top: '18%',
              left: '60%',
              animation: 'cloudDrift 20s linear infinite reverse',
            }}
          />
          <div
            className="absolute w-24 h-12 rounded-full"
            style={{
              background: 'rgba(255,255,255,0.18)',
              top: '8%',
              left: '40%',
              animation: 'cloudDrift 30s linear infinite',
            }}
          />
        </div>

        {/* Content */}
        <div
          className="relative z-10 flex flex-col items-center"
          style={{ animation: 'welcomeSlideUp 0.7s cubic-bezier(0.34, 1.56, 0.64, 1) forwards' }}
        >
          {/* Pet Image */}
          <div
            className="relative w-40 h-40 mb-6"
            style={{ animation: 'petFloat 3s ease-in-out infinite' }}
          >
            {/* Glow behind pet */}
            <div
              className="absolute inset-0 rounded-full"
              style={{
                background: 'radial-gradient(circle, rgba(255,255,255,0.25) 0%, transparent 70%)',
                transform: 'scale(1.5)',
              }}
            />
            <img
              src="/assets/pet-cat.png"
              alt="宠物伙伴"
              className="w-full h-full object-contain relative z-10"
              style={{ filter: 'drop-shadow(0 8px 16px rgba(0,0,0,0.2))' }}
              draggable={false}
            />
          </div>

          {/* Welcome Message Bubble */}
          <div
            className="relative px-5 py-3.5 rounded-2xl rounded-bl-sm mb-8 max-w-[260px]"
            style={{
              background: 'rgba(255, 255, 255, 0.95)',
              boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
              animation: 'messagePop 0.5s ease-out 0.3s both',
            }}
          >
            <p className="text-gray-700 text-sm font-medium leading-relaxed text-center">
              Hi，我是你的小伙伴
              <br />
              跟我一起学英语吧！
            </p>
            {/* Speech bubble tail */}
            <div
              className="absolute -bottom-2 left-6 w-4 h-4 rotate-45"
              style={{ background: 'rgba(255, 255, 255, 0.95)' }}
            />
          </div>

          {/* Start Button */}
          <button
            className="flex items-center gap-2 px-8 py-3.5 rounded-full cursor-pointer active:scale-95 transition-transform"
            style={{
              background: 'linear-gradient(135deg, #FFCC00 0%, #FFB800 100%)',
              boxShadow: '0 4px 20px rgba(255, 204, 0, 0.4)',
              animation: 'buttonAppear 0.5s ease-out 0.6s both',
            }}
            onClick={handleStart}
          >
            <span className="text-[#1A1F4B] font-bold text-base">开始探险</span>
            <ArrowRight size={18} className="text-[#1A1F4B]" />
          </button>
        </div>

        <style>{`
          @keyframes welcomeSlideUp {
            from { opacity: 0; transform: translateY(30px); }
            to { opacity: 1; transform: translateY(0); }
          }
          @keyframes petFloat {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-10px); }
          }
          @keyframes messagePop {
            from { opacity: 0; transform: scale(0.9) translateY(8px); }
            to { opacity: 1; transform: scale(1) translateY(0); }
          }
          @keyframes buttonAppear {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
          }
          @keyframes cloudDrift {
            from { transform: translateX(-100px); }
            to { transform: translateX(calc(100vw + 100px)); }
          }
        `}</style>
      </div>
    );
  }

  // Nickname Step
  if (step === 'nickname') {
    return (
      <div
        className="relative w-full h-screen overflow-hidden flex flex-col items-center justify-center px-6"
        style={{
          background: 'linear-gradient(180deg, #87CEEB 0%, #4DAEE8 40%, #2A8BCF 100%)',
        }}
      >
        {/* Content */}
        <div
          className="relative z-10 flex flex-col items-center w-full max-w-xs"
          style={{ animation: 'stepSlideIn 0.4s ease-out forwards' }}
        >
          {/* Pet (smaller, top) */}
          <div
            className="w-24 h-24 mb-5"
            style={{ animation: 'petFloat 3s ease-in-out infinite' }}
          >
            <img
              src="/assets/pet-cat.png"
              alt="宠物伙伴"
              className="w-full h-full object-contain"
              style={{ filter: 'drop-shadow(0 4px 10px rgba(0,0,0,0.2))' }}
              draggable={false}
            />
          </div>

          {/* Title */}
          <h2
            className="text-white font-bold text-xl mb-1"
            style={{ textShadow: '0 2px 8px rgba(0,0,0,0.2)' }}
          >
            给自己起个名字吧
          </h2>
          <p className="text-white/60 text-sm mb-6">我会用这个名字称呼你哦</p>

          {/* Input Card */}
          <div
            className="w-full rounded-2xl p-5 mb-4"
            style={{
              background: 'rgba(255, 255, 255, 0.95)',
              boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
            }}
          >
            {/* Nickname Input */}
            <div className="relative mb-4">
              <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
                <User size={18} className="text-gray-400" />
              </div>
              <input
                type="text"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder="小探险家"
                maxLength={8}
                className="w-full pl-10 pr-4 py-3 rounded-xl text-gray-800 text-base font-medium outline-none"
                style={{
                  background: 'rgba(0,0,0,0.04)',
                  border: '2px solid rgba(78, 205, 196, 0.2)',
                  transition: 'border-color 0.3s ease',
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = 'rgba(78, 205, 196, 0.6)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = 'rgba(78, 205, 196, 0.2)';
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleConfirmNickname();
                }}
              />
              <p className="text-gray-400 text-[11px] mt-1.5 text-right">
                {nickname.length}/8 字
              </p>
            </div>

            {/* Quick options */}
            <div className="flex gap-2 mb-1">
              {['小探险家', '小学霸', '小勇士'].map((name) => (
                <button
                  key={name}
                  className="px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-all active:scale-95"
                  style={{
                    background: nickname === name ? 'rgba(78, 205, 196, 0.15)' : 'rgba(0,0,0,0.04)',
                    color: nickname === name ? '#2A8B83' : '#888',
                    border: nickname === name ? '1.5px solid rgba(78, 205, 196, 0.3)' : '1.5px solid transparent',
                  }}
                  onClick={() => setNickname(name)}
                >
                  {name}
                </button>
              ))}
            </div>
          </div>

          {/* Confirm Button */}
          <button
            className="w-full max-w-xs flex items-center justify-center gap-2 py-3.5 rounded-2xl cursor-pointer active:scale-98 transition-transform"
            style={{
              background: 'linear-gradient(135deg, #4ECDC4 0%, #2EB5AC 100%)',
              boxShadow: '0 4px 20px rgba(78, 205, 196, 0.35)',
            }}
            onClick={handleConfirmNickname}
          >
            <span className="text-white font-bold text-base">确认</span>
            <ArrowRight size={16} className="text-white" />
          </button>
        </div>

        <style>{`
          @keyframes stepSlideIn {
            from { opacity: 0; transform: translateX(30px); }
            to { opacity: 1; transform: translateX(0); }
          }
        `}</style>
      </div>
    );
  }

  // Greeting Step
  if (step === 'greeting') {
    return (
      <div
        className="relative w-full h-screen overflow-hidden flex flex-col items-center justify-center px-6"
        style={{
          background: 'linear-gradient(180deg, #87CEEB 0%, #4DAEE8 40%, #2A8BCF 100%)',
        }}
      >
        {/* Sparkle effects */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {[...Array(12)].map((_, i) => (
            <div
              key={i}
              className="absolute"
              style={{
                left: `${10 + Math.random() * 80}%`,
                top: `${10 + Math.random() * 80}%`,
                animation: `sparkleTwinkle ${2 + Math.random() * 2}s ease-in-out ${Math.random() * 2}s infinite`,
              }}
            >
              <Sparkles
                size={12 + Math.random() * 10}
                className="text-yellow-300"
                style={{ opacity: 0.4 + Math.random() * 0.4 }}
              />
            </div>
          ))}
        </div>

        {/* Content */}
        <div
          className="relative z-10 flex flex-col items-center"
          style={{ animation: 'greetingAppear 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) forwards' }}
        >
          {/* Pet */}
          <div
            className="w-32 h-32 mb-6"
            style={{ animation: 'petFloat 3s ease-in-out infinite' }}
          >
            <div
              className="absolute inset-0 rounded-full"
              style={{
                background: 'radial-gradient(circle, rgba(255,255,255,0.2) 0%, transparent 70%)',
                transform: 'scale(1.4)',
              }}
            />
            <img
              src="/assets/pet-cat.png"
              alt="宠物伙伴"
              className="w-full h-full object-contain relative z-10"
              style={{ filter: 'drop-shadow(0 6px 12px rgba(0,0,0,0.2))' }}
              draggable={false}
            />
          </div>

          {/* Greeting Text */}
          <div className="text-center mb-3">
            <h2
              className="text-4xl font-extrabold mb-2"
              style={{
                color: '#FFFFFF',
                textShadow: '0 2px 12px rgba(0,0,0,0.15)',
                fontFamily: 'Nunito, Quicksand, sans-serif',
                animation: 'textFadeIn 0.5s ease-out 0.3s both',
              }}
            >
              Hello,
            </h2>
            <h2
              className="text-3xl font-extrabold"
              style={{
                color: '#FFCC00',
                textShadow: '0 2px 12px rgba(255, 204, 0, 0.3)',
                fontFamily: 'Nunito, Quicksand, "PingFang SC", "Microsoft YaHei", sans-serif',
                animation: 'textFadeIn 0.5s ease-out 0.5s both',
              }}
            >
              {nickname}!
            </h2>
          </div>

          {/* Message */}
          <p
            className="text-white/70 text-sm mb-8 text-center"
            style={{ animation: 'textFadeIn 0.5s ease-out 0.7s both' }}
          >
            准备好开始你的英语冒险了吗？
          </p>

          {/* Enter Button */}
          <button
            className="flex items-center gap-2 px-10 py-4 rounded-full cursor-pointer active:scale-95 transition-transform"
            style={{
              background: 'linear-gradient(135deg, #FFCC00 0%, #FFB800 100%)',
              boxShadow: '0 4px 24px rgba(255, 204, 0, 0.45)',
              animation: 'buttonAppear 0.5s ease-out 0.9s both',
            }}
            onClick={handleEnterApp}
          >
            <span className="text-[#1A1F4B] font-bold text-lg">进入单词小岛</span>
            <ArrowRight size={20} className="text-[#1A1F4B]" />
          </button>
        </div>

        <style>{`
          @keyframes greetingAppear {
            from { opacity: 0; transform: scale(0.9); }
            to { opacity: 1; transform: scale(1); }
          }
          @keyframes textFadeIn {
            from { opacity: 0; transform: translateY(15px); }
            to { opacity: 1; transform: translateY(0); }
          }
          @keyframes buttonAppear {
            from { opacity: 0; transform: translateY(10px) scale(0.95); }
            to { opacity: 1; transform: translateY(0) scale(1); }
          }
          @keyframes sparkleTwinkle {
            0%, 100% { opacity: 0.2; transform: scale(0.8); }
            50% { opacity: 0.8; transform: scale(1.2); }
          }
        `}</style>
      </div>
    );
  }

  return null;
}
