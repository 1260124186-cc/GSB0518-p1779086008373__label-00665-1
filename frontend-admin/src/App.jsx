import { useState, useEffect, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { Button } from './components/Button';
import { Card } from './components/Card';
import { LotteryMachine } from './components/LotteryMachine';
import { WinnerList } from './components/WinnerList';
import { Background } from './components/Background';
import { Toast } from './components/Toast';
import { ImportModal } from './components/ImportModal';
import { EMPLOYEES } from './data/employees';
import { Upload, RotateCcw } from 'lucide-react';

const PRIZE_CONFIG = [
  { name: '三等奖', count: 3 },
  { name: '二等奖', count: 2 },
  { name: '一等奖', count: 1 },
];

function App() {
  // State
  const [isActive, setIsActive] = useState(false); // 整个抽奖活动是否开始
  const [candidates, setCandidates] = useState([]); // 候选人池
  const [winners, setWinners] = useState({ '三等奖': [], '二等奖': [], '一等奖': [] });
  const [currentTierIndex, setCurrentTierIndex] = useState(0); // 当前奖项索引 (0: 三等奖, 1: 二等奖...)
  const [isRolling, setIsRolling] = useState(false);
  const [toastMsg, setToastMsg] = useState(null);
  const [currentWinner, setCurrentWinner] = useState(null); // 当前抽中的员工
  const [isProcessing, setIsProcessing] = useState(false); // 防止快速重复操作
  const [showImportModal, setShowImportModal] = useState(false);
  const [isDefaultData, setIsDefaultData] = useState(true);

  // Derived State
  const currentTier = PRIZE_CONFIG[currentTierIndex];
  const isFinished = currentTierIndex >= PRIZE_CONFIG.length;
  const totalPrizeCount = PRIZE_CONFIG.reduce((sum, tier) => sum + tier.count, 0);

  // Effects
  useEffect(() => {
    // Initialize with default data
    setCandidates([...EMPLOYEES]);
  }, []);

  useEffect(() => {
    if (!isActive) {
      resetGame();
    }
  }, [isActive]);

  const resetGame = () => {
    setWinners({ '三等奖': [], '二等奖': [], '一等奖': [] });
    setCurrentTierIndex(0);
    setIsRolling(false);
    setToastMsg(null);
    setCurrentWinner(null);
    setIsProcessing(false);
  };

  const handleImport = useCallback((names, fileName) => {
    setCandidates([...names]);
    setIsDefaultData(false);
    setToastMsg({ type: 'success', text: `成功导入 ${names.length} 人（${fileName}）` });
  }, []);

  const handleRestoreDefault = () => {
    setCandidates([...EMPLOYEES]);
    setIsDefaultData(true);
    setToastMsg({ type: 'info', text: '已恢复默认演示数据' });
  };

  const handleStartGame = () => {
    setIsActive(true);
    resetGame();
    setToastMsg({ type: 'info', text: '年会抽奖正式开始！' });
  };

  const handleEndGame = () => {
    setIsActive(false);
    setToastMsg({ type: 'info', text: '数据已清零' });
  };

  const fireConfetti = () => {
    const duration = 3000;
    const end = Date.now() + duration;

    (function frame() {
      confetti({
        particleCount: 5,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ['#D7261E', '#FDD169']
      });
      confetti({
        particleCount: 5,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ['#D7261E', '#FDD169']
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    }());
  };

  const drawWinner = useCallback(() => {
    // 如果正在处理中，直接返回，防止重复触发
    if (isProcessing) {
      return;
    }

    // 如果已经全部抽完，直接返回，不执行任何操作
    if (currentTierIndex >= PRIZE_CONFIG.length) {
      setIsRolling(false);
      setIsProcessing(false);
      return;
    }

    if (candidates.length === 0) {
      setToastMsg({ type: 'error', text: '没有更多候选人了！' });
      setIsRolling(false);
      setIsProcessing(false);
      return;
    }

    // 设置处理中状态
    setIsProcessing(true);

    // Pick random winner
    const winnerIndex = Math.floor(Math.random() * candidates.length);
    const winnerName = candidates[winnerIndex];

    // Set current winner immediately
    setCurrentWinner(winnerName);

    // Remove from pool
    const newCandidates = [...candidates];
    newCandidates.splice(winnerIndex, 1);
    setCandidates(newCandidates);

    // Add to winners
    const tierName = currentTier.name;
    const currentTierWinners = [...winners[tierName], winnerName];

    setWinners(prev => ({
      ...prev,
      [tierName]: currentTierWinners
    }));

    setToastMsg({ type: 'success', text: `恭喜 ${winnerName} 获得 ${tierName}！` });
    fireConfetti();

    // Check if tier is full
    if (currentTierWinners.length >= currentTier.count) {
      // Move to next tier after delay
      setTimeout(() => {
        if (currentTierIndex < PRIZE_CONFIG.length - 1) {
          setCurrentTierIndex(prev => prev + 1);
          setCurrentWinner(null); // 清空当前中奖者，准备下一轮
          setIsProcessing(false); // 允许下一次操作
        } else {
          setCurrentTierIndex(prev => prev + 1); // Mark as finished
          setToastMsg({ type: 'success', text: '所有奖项抽取完毕！' });
          setIsProcessing(false);
        }
      }, 1500);
    } else {
      // 同一奖项继续抽取，延迟清空当前中奖者并允许下一次操作
      setTimeout(() => {
        setCurrentWinner(null);
        setIsProcessing(false); // 允许下一次操作
      }, 1500);
    }
  }, [candidates, currentTier, winners, currentTierIndex, isProcessing]);

  // Keyboard Handler - 开始抽奖后直接响应Enter键
  useEffect(() => {
    const handleKeyDown = (e) => {
      // 如果未激活、已结束、或者正在处理中，直接返回
      if (!isActive || isFinished || isProcessing) {
        return;
      }

      if (e.key === 'Enter') {
        e.preventDefault(); // 防止表单提交等默认行为

        // 双重检查：确保未结束且未在处理中
        if (isFinished || isProcessing) {
          return;
        }

        if (isRolling) {
          // Stop rolling and pick winner
          setIsRolling(false);
          setIsProcessing(true); // 设置处理中状态，防止重复触发
          // 再次检查是否已结束，防止在异步操作中状态变化
          const currentFinished = currentTierIndex >= PRIZE_CONFIG.length;
          if (!currentFinished) {
            drawWinner();
          } else {
            setIsProcessing(false);
          }
        } else {
          // Start rolling
          // 再次检查是否已结束
          const currentFinished = currentTierIndex >= PRIZE_CONFIG.length;
          if (!currentFinished) {
            setIsRolling(true);
            setCurrentWinner(null); // 开始滚动时清空之前的中奖者
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isActive, isFinished, isRolling, isProcessing, drawWinner, currentTierIndex]);

  return (
    <div className="relative w-screen h-screen flex flex-col items-center justify-center p-8 overflow-hidden">
      <Background />

      {/* Toast */}
      {toastMsg && <Toast message={toastMsg.text} type={toastMsg.type} onClose={() => setToastMsg(null)} />}

      {/* Import Modal */}
      <ImportModal
        isOpen={showImportModal}
        onClose={() => setShowImportModal(false)}
        onImport={handleImport}
        minCount={totalPrizeCount}
      />

      {/* Header / Logo */}
      <div className="absolute top-8 left-8 flex items-center gap-4 z-10">
        <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-lg border-2 border-cny-gold">
           <span className="font-bold text-cny-red text-xs">LOGO</span>
        </div>
        <div>
          <h1 className="text-3xl font-bold text-white drop-shadow-md">2026 新春年会</h1>
          {!isDefaultData && (
            <span className="text-xs text-cny-gold/80">已导入自定义名单</span>
          )}
        </div>
      </div>

      {/* Top Right Controls */}
      <div className="absolute top-8 right-8 flex gap-3 z-20">
        {!isActive && (
          <>
            <button
              onClick={() => setShowImportModal(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-full font-medium text-white bg-white/10 backdrop-blur-sm border border-white/30 hover:bg-white/20 transition-all duration-300"
            >
              <Upload className="w-4 h-4" />
              <span>导入花名册</span>
            </button>
            {!isDefaultData && (
              <button
                onClick={handleRestoreDefault}
                className="flex items-center gap-2 px-4 py-2 rounded-full font-medium text-white bg-white/10 backdrop-blur-sm border border-white/30 hover:bg-white/20 transition-all duration-300"
              >
                <RotateCcw className="w-4 h-4" />
                <span>恢复演示数据</span>
              </button>
            )}
          </>
        )}
        {isActive && (
          <div className="flex items-center gap-2 px-4 py-2 rounded-full text-sm text-white/60 bg-white/5 backdrop-blur-sm border border-white/10">
            <span>候选人池: {candidates.length} 人</span>
          </div>
        )}
      </div>

      <div className="w-full max-w-7xl grid grid-cols-12 gap-8 h-[70vh] z-10">
        {/* Left: Winner List (3 cols) */}
        <div className="col-span-3 h-full">
          <Card title="中奖名单" className="h-full bg-opacity-95">
             <WinnerList winners={winners} />
          </Card>
        </div>

        {/* Center: Main Stage (6 cols) */}
        <div className="col-span-6 h-full flex items-center justify-center">
          {isActive && !isFinished ? (
            <Card className="w-full h-full flex flex-col border-cny-gold/50 shadow-2xl bg-white/95">
              <div className="flex-1 flex items-center justify-center">
                <LotteryMachine
                  candidates={candidates}
                  isRolling={isRolling}
                  currentWinner={currentWinner}
                  currentTier={currentTier.name}
                />
              </div>
              <div className="pb-6 text-center text-gray-400 text-sm">
                按 <kbd className="px-2 py-1 bg-gray-200 rounded text-gray-700 font-mono mx-1">Enter</kbd>
                {isRolling ? '停止' : '开始滚动'}
              </div>
            </Card>
          ) : isFinished && isActive ? (
            <Card className="w-full h-full flex flex-col items-center justify-center">
               <h2 className="text-4xl font-bold text-cny-red mb-4">抽奖结束</h2>
               <p className="text-gray-600 mb-4">所有奖项已名花有主</p>
               <p className="text-sm text-gray-500">点击右下角"结束"按钮可清空数据并重新开始</p>
            </Card>
          ) : (
            <div className="text-center text-white/80">
              <h1 className="text-6xl font-bold mb-4 text-cny-gold drop-shadow-lg">恭喜发财</h1>
              <p className="text-2xl">点击右下角“开始”进入抽奖</p>
            </div>
          )}
        </div>

        {/* Right: Info / Placeholder (3 cols) - Can be used for rules or next prize info */}
        <div className="col-span-3 h-full flex flex-col gap-4">
           <Card title="当前奖项" className="h-1/3 flex flex-col items-center justify-center">
              {isActive && !isFinished ? (
                <>
                  <div className="text-4xl font-bold text-cny-red mb-2">{currentTier.name}</div>
                  <div className="text-gray-500">本轮名额: {currentTier.count} 人</div>
                  <div className="text-gray-500">已中奖: {winners[currentTier.name]?.length || 0} 人</div>
                </>
              ) : (
                 <div className="text-gray-400">等待开始</div>
              )}
           </Card>

           <Card title="抽奖规则" className="h-2/3 text-sm text-gray-600 leading-relaxed px-6 py-4">
              <ul className="list-disc pl-4 space-y-2">
                <li>按顺序抽取三等奖、二等奖、一等奖。</li>
                <li>中奖员工不参与后续奖项。</li>
                <li>操作员点击回车键控制开始/停止。</li>
                <li>最终解释权归公司所有。</li>
              </ul>
           </Card>
        </div>
      </div>

      {/* Footer Controls */}
      <div className="absolute bottom-8 right-8 flex gap-4 z-20">
        {!isActive ? (
          <Button onClick={handleStartGame} variant="primary" className="text-xl px-12 py-4 shadow-orange-500/50">
            开始抽奖
          </Button>
        ) : (
          <button
            onClick={handleEndGame}
            className="px-8 py-3 text-lg rounded-full font-bold bg-cny-dark text-white border-2 border-cny-dark hover:bg-red-900 transition-all duration-300 shadow-lg"
            tabIndex={-1}
          >
            结束 / 重置
          </button>
        )}
      </div>
    </div>
  );
}

export default App;
