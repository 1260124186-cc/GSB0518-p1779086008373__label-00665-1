import { Trophy, Award, Medal, Star } from 'lucide-react';

const tierConfig = {
  '一等奖': { icon: Trophy, color: 'text-yellow-500', bg: 'bg-yellow-50', border: 'border-yellow-300' },
  '二等奖': { icon: Award, color: 'text-gray-400', bg: 'bg-gray-50', border: 'border-gray-300' },
  '三等奖': { icon: Medal, color: 'text-amber-600', bg: 'bg-amber-50', border: 'border-amber-300' },
};

const WinnerItem = ({ name, isNew }) => (
  <div className={`flex items-center gap-2 px-3 py-2 rounded-md mb-1 ${isNew ? 'animate-pulse bg-cny-gold/20' : 'bg-white/50'}`}>
    <Star size={12} className="text-cny-gold" />
    <span className="font-medium text-cny-dark">{name}</span>
  </div>
);

const TierSection = ({ tier, winners }) => {
  if (winners.length === 0) return null;

  const config = tierConfig[tier];
  const Icon = config.icon;

  return (
    <div className={`mb-4 rounded-lg ${config.bg} ${config.border} border p-3`}>
      <div className={`flex items-center gap-2 mb-2 pb-2 border-b ${config.border}`}>
        <Icon size={18} className={config.color} />
        <span className={`font-bold ${config.color}`}>{tier}</span>
        <span className="text-xs text-gray-400 ml-auto">{winners.length}人</span>
      </div>
      <div className="space-y-1">
        {winners.map((name, i) => (
          <WinnerItem key={`${tier}-${name}-${i}`} name={name} isNew={i === winners.length - 1} />
        ))}
      </div>
    </div>
  );
};

export const WinnerList = ({ winners }) => {
  const hasWinners = winners['三等奖'].length > 0 || winners['二等奖'].length > 0 || winners['一等奖'].length > 0;

  return (
    <div className="h-full overflow-y-auto pr-2 custom-scrollbar">
      {!hasWinners ? (
        <div className="h-full flex flex-col items-center justify-center text-gray-400">
          <Trophy size={48} className="mb-2 opacity-50" />
          <p>暂无中奖名单</p>
        </div>
      ) : (
        <>
          <TierSection tier="一等奖" winners={winners['一等奖']} />
          <TierSection tier="二等奖" winners={winners['二等奖']} />
          <TierSection tier="三等奖" winners={winners['三等奖']} />
        </>
      )}
    </div>
  );
};
