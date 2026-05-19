import { useEffect, useState, useRef } from 'react';

export const LotteryMachine = ({ candidates, isRolling, currentWinner, currentTier }) => {
  const [displayParams, setDisplayParams] = useState('准备就绪');
  const frameRef = useRef();

  useEffect(() => {
    if (isRolling) {
      // 滚动时，清空当前显示的中奖者，随机显示候选人
      const animate = () => {
        if (candidates.length > 0) {
          const randomIndex = Math.floor(Math.random() * candidates.length);
          setDisplayParams(candidates[randomIndex]);
        }
        frameRef.current = requestAnimationFrame(animate);
      };
      frameRef.current = requestAnimationFrame(animate);
    } else {
      // 停止滚动时
      cancelAnimationFrame(frameRef.current);
      if (currentWinner) {
        // 如果有中奖者，显示中奖者名字
        setDisplayParams(currentWinner);
      } else {
        // 如果没有中奖者，显示等待文案
        setDisplayParams('准备抽取');
      }
    }

    return () => cancelAnimationFrame(frameRef.current);
  }, [isRolling, candidates, currentWinner]);

  return (
    <div className="flex flex-col items-center">
      <div className="text-cny-gold text-2xl mb-4 font-bold tracking-widest">
        {isRolling ? '正在抽取...' : `正在进行：${currentTier}`}
      </div>
      <div className="relative w-80 h-80 flex items-center justify-center">
        {/* Decor circle */}
        <div className={`absolute inset-0 rounded-full border-8 border-dashed border-cny-gold/50 ${isRolling ? 'animate-spin' : ''}`} style={{ animationDuration: '10s' }}></div>
        <div className="absolute inset-4 rounded-full bg-cny-red shadow-inner flex items-center justify-center border-4 border-cny-gold">
           <div className={`text-6xl font-black text-white tracking-wider ${isRolling ? 'animate-pulse' : 'animate-bounce-slow'}`}>
             {displayParams}
           </div>
        </div>
      </div>
    </div>
  );
};
