import { useState, useEffect, useCallback, useRef } from 'react';
import confetti from 'canvas-confetti';
import { Button } from './components/Button';
import { Card } from './components/Card';
import { LotteryMachine } from './components/LotteryMachine';
import { WinnerList } from './components/WinnerList';
import { Background } from './components/Background';
import { Toast } from './components/Toast';
import { EMPLOYEES } from './data/employees';
import { importRoster } from './utils/importRoster';
import { Upload, RotateCcw, Users } from 'lucide-react';

const PRIZE_CONFIG = [
  { name: '三等奖', count: 3 },
  { name: '二等奖', count: 2 },
  { name: '一等奖', count: 1 },
];

const TOTAL_PRIZE_COUNT = PRIZE_CONFIG.reduce((sum, p) => sum + p.count, 0);

function App() {
  const [isActive, setIsActive] = useState(false);
  const [candidates, setCandidates] = useState([]);
  const [winners, setWinners] = useState({ '三等奖': [], '二等奖': [], '一等奖': [] });
  const [currentTierIndex, setCurrentTierIndex] = useState(0);
  const [isRolling, setIsRolling] = useState(false);
  const [toastMsg, setToastMsg] = useState(null);
  const [currentWinner, setCurrentWinner] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [rosterSource, setRosterSource] = useState('default');
  const fileInputRef = useRef(null);

  // Derived State
  const currentTier = PRIZE_CONFIG[currentTierIndex];
  const isFinished = currentTierIndex >= PRIZE_CONFIG.length;

  // Effects
  useEffect(() => {
    setCandidates([...EMPLOYEES]);
  }, []);

  const resetGame = () => {
    setCandidates([...EMPLOYEES]);
    setWinners({ '三等奖': [], '二等奖': [], '一等奖': [] });
    setCurrentTierIndex(0);
    setIsRolling(false);
    setToastMsg(null);
    setCurrentWinner(null);
    setIsProcessing(false);
    setRosterSource('default');
  };

  const handleImport = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (isActive) {
      setToastMsg({ type: 'error', text: '抽奖已开始，无法导入花名册' });
      e.target.value = '';
      return;
    }

    setIsImporting(true);
    try {
      const result = await importRoster(file, TOTAL_PRIZE_COUNT);
      if (result.success) {
        setCandidates([...result.names]);
        setRosterSource(file.name);
        setToastMsg({ type: 'success', text: `导入成功！共 ${result.count} 人` });
      } else {
        setToastMsg({ type: 'error', text: result.error });
      }
    } catch {
      setToastMsg({ type: 'error', text: '导入失败，请检查文件格式' });
    } finally {
      setIsImporting(false);
      e.target.value = '';
    }
  };

  const handleRestoreDefaults = () => {
    if (isActive) {
      setToastMsg({ type: 'error', text: '抽奖已开始，无法恢复默认数据' });
      return;
    }
    setCandidates([...EMPLOYEES]);
    setRosterSource('default');
    setToastMsg({ type: 'info', text: '已恢复默认演示数据' });
  };

  const handleStartGame = () => {
    if (candidates.length === 0) {
      setToastMsg({ type: 'error', text: '候选人池为空，请先导入花名册或恢复默认数据' });
      return;
    }
    if (candidates.length < TOTAL_PRIZE_COUNT) {
      setToastMsg({ type: 'error', text: `候选人数(${candidates.length})少于总中奖名额(${TOTAL_PRIZE_COUNT})` });
      return;
    }
    setIsActive(true);
    setWinners({ '三等奖': [], '二等奖': [], '一等奖': [] });
    setCurrentTierIndex(0);
    setIsRolling(false);
    setToastMsg(null);
    setCurrentWinner(null);
    setIsProcessing(false);
    setToastMsg({ type: 'info', text: '年会抽奖正式开始！' });
  };

  const handleEndGame = () => {
    setIsActive(false);
    setCandidates([...EMPLOYEES]);
    setRosterSource('default');
    setWinners({ '三等奖': [], '二等奖': [], '一等奖': [] });
    setCurrentTierIndex(0);
    setIsRolling(false);
    setCurrentWinner(null);
    setIsProcessing(false);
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

      {/* Header / Logo */}
      <div className="absolute top-8 left-8 flex items-center gap-4 z-10">
        <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-lg border-2 border-cny-gold">
           <span className="font-bold text-cny-red text-xs">LOGO</span>
        </div>
        <h1 className="text-3xl font-bold text-white drop-shadow-md">2026 新春年会</h1>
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
           <Card title="花名册导入" className="flex flex-col gap-2 px-4 py-3">
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <Users size={14} />
                <span>候选人: {candidates.length} 人</span>
                <span className="text-xs text-gray-400">
                  ({rosterSource === 'default' ? '默认数据' : rosterSource})
                </span>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls,.csv"
                className="hidden"
                onChange={handleImport}
              />

              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={isActive || isImporting}
                className={`w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-medium border-2 transition-all duration-200 ${
                  isActive
                    ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed'
                    : 'bg-cny-gold/10 text-cny-red border-cny-gold hover:bg-cny-gold/20 hover:border-cny-gold/80'
                }`}
              >
                <Upload size={16} />
                {isImporting ? '导入中...' : '导入花名册'}
              </button>

              <p className="text-xs text-gray-400 text-center">
                支持 .xlsx / .xls / .csv，取第2列为姓名
              </p>

              {rosterSource !== 'default' && (
                <button
                  onClick={handleRestoreDefaults}
                  disabled={isActive}
                  className={`w-full flex items-center justify-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all duration-200 ${
                    isActive
                      ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed'
                      : 'bg-gray-50 text-gray-600 border-gray-300 hover:bg-gray-100 hover:border-gray-400'
                  }`}
                >
                  <RotateCcw size={12} />
                  恢复默认演示数据
                </button>
              )}

              {rosterSource === 'default' && (
                <p className="text-xs text-gray-400 text-center italic">
                  当前使用默认演示数据，可导入花名册替换
                </p>
              )}
           </Card>

           <Card title="当前奖项" className="h-1/4 flex flex-col items-center justify-center">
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

           <Card title="抽奖规则" className="flex-1 text-sm text-gray-600 leading-relaxed px-6 py-4 overflow-y-auto">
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
