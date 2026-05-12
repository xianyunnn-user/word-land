import { useState, useEffect } from 'react';
import OceanScene from '../components/OceanScene';
import StatusBar from '../components/StatusBar';
import IslandExplorer from '../components/IslandExplorer';
import PetCompanion from '../components/PetCompanion';
import BottomNav from '../components/BottomNav';

export default function Home() {
  const [isLoaded, setIsLoaded] = useState(false);

  // User state
  const savedNickname = localStorage.getItem('word_island_nickname') || '小探险家';
  const [userState] = useState({
    nickname: savedNickname,
    stars: 125,
    coins: 36,
    hasPetNotification: true,
  });

  useEffect(() => {
    const timer = setTimeout(() => setIsLoaded(true), 100);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div
      className="relative w-full h-screen overflow-hidden"
      style={{
        opacity: isLoaded ? 1 : 0,
        transition: 'opacity 1.2s ease-out',
      }}
    >
      {/* Ocean & Sky Background */}
      <OceanScene />

      {/* Main Content Layer */}
      <div className="relative z-10 w-full h-full flex flex-col">
        {/* Scrollable Content Area */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden pt-16 pb-24">
          {/* Page Title */}
          <div className="page-enter stagger-1 px-4 mb-4">
            <h1
              className="text-center text-2xl font-extrabold tracking-widest"
              style={{
                color: '#FFFFFF',
                textShadow: '0 2px 12px rgba(78, 205, 196, 0.4), 0 0 40px rgba(78, 205, 196, 0.15)',
                fontFamily: 'Nunito, Quicksand, "PingFang SC", "Microsoft YaHei", sans-serif',
              }}
            >
              单词小岛
            </h1>
            <p
              className="text-center text-sm mt-1"
              style={{
                color: '#A3B8CC',
                textShadow: '0 1px 4px rgba(0,0,0,0.5)',
              }}
            >
              开启你的英语探险之旅
            </p>
          </div>

          {/* Island Explorer */}
          <IslandExplorer />
        </div>

        {/* Fixed UI Overlays */}
        <StatusBar
          nickname={userState.nickname}
          stars={userState.stars}
          coins={userState.coins}
        />

        <PetCompanion hasNotification={userState.hasPetNotification} />

        <BottomNav />
      </div>
    </div>
  );
}
