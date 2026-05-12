import { Star, Coins } from 'lucide-react';

interface StatusBarProps {
  nickname: string;
  stars: number;
  coins: number;
  avatarUrl?: string;
}

export default function StatusBar({ nickname, stars, coins, avatarUrl }: StatusBarProps) {
  return (
    <div
      className="fixed top-0 left-0 right-0 z-50 px-4 pt-3 pb-2"
      style={{
        background: 'linear-gradient(180deg, rgba(10, 61, 122, 0.8) 0%, rgba(10, 61, 122, 0.3) 70%, transparent 100%)',
        backdropFilter: 'blur(4px)',
      }}
    >
      <div className="flex items-center justify-between max-w-lg mx-auto">
        {/* Left: User Avatar + Nickname */}
        <div className="flex items-center gap-2.5">
          <div
            className="relative w-10 h-10 rounded-full overflow-hidden flex-shrink-0"
            style={{
              border: '2.5px solid #FFCC00',
              boxShadow: '0 0 8px rgba(255, 204, 0, 0.3)',
            }}
          >
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt="avatar"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center">
                <span className="text-white font-bold text-base">
                  {nickname.charAt(0)}
                </span>
              </div>
            )}
          </div>
          <span
            className="text-white font-semibold text-base tracking-wide"
            style={{ textShadow: '0 1px 4px rgba(0,0,0,0.5)' }}
          >
            {nickname}
          </span>
        </div>

        {/* Right: Stars + Coins */}
        <div className="flex items-center gap-2.5">
          {/* Stars Capsule */}
          <div
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full"
            style={{
              background: 'rgba(15, 70, 130, 0.75)',
              border: '1px solid rgba(255, 204, 0, 0.25)',
              backdropFilter: 'blur(10px)',
            }}
          >
            <Star
              size={16}
              className="fill-yellow-400 text-yellow-400 flex-shrink-0"
              style={{ filter: 'drop-shadow(0 0 3px rgba(255, 204, 0, 0.5))' }}
            />
            <span
              className="text-yellow-400 font-bold text-sm min-w-[24px] text-center"
              style={{ fontFamily: 'Nunito, Quicksand, sans-serif' }}
            >
              {stars}
            </span>
          </div>

          {/* Coins Capsule */}
          <div
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full"
            style={{
              background: 'rgba(15, 70, 130, 0.75)',
              border: '1px solid rgba(255, 204, 0, 0.25)',
              backdropFilter: 'blur(10px)',
            }}
          >
            <Coins
              size={16}
              className="text-yellow-400 flex-shrink-0"
              style={{ filter: 'drop-shadow(0 0 3px rgba(255, 204, 0, 0.5))' }}
            />
            <span
              className="text-yellow-400 font-bold text-sm min-w-[24px] text-center"
              style={{ fontFamily: 'Nunito, Quicksand, sans-serif' }}
            >
              {coins}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
