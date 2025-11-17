import React from 'react';

interface PortfolioSummaryProps {
  cash: number;
  shares: number;
  stockPrice: number;
  initialCash: number;
}

const PortfolioSummary: React.FC<PortfolioSummaryProps> = ({ cash, shares, stockPrice, initialCash }) => {
  const stockValue = shares * stockPrice;
  const totalAssets = cash + stockValue;
  const profitAndLoss = totalAssets - initialCash;
  const rateOfReturn = initialCash > 0 ? (profitAndLoss / initialCash) * 100 : 0;

  const formatCurrency = (value: number) => `₩${Math.round(value).toLocaleString()}`;
  const formatPercentage = (value: number) => `${value.toFixed(2)}%`;
  
  const profitColor = profitAndLoss >= 0 ? 'text-green-400' : 'text-red-400';

  return (
    <div className="bg-gray-800 p-6 rounded-xl shadow-lg">
      <h2 className="text-2xl font-bold text-cyan-400 mb-6">내 포트폴리오</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
        <div className="bg-gray-700 p-4 rounded-lg">
          <p className="text-sm text-gray-400">보유 현금</p>
          <p className="text-2xl font-semibold text-green-400">{formatCurrency(cash)}</p>
        </div>
        <div className="bg-gray-700 p-4 rounded-lg">
          <p className="text-sm text-gray-400">보유 주식</p>
          <p className="text-2xl font-semibold text-yellow-400">{shares.toLocaleString()} 주</p>
        </div>
        <div className="bg-gray-700 p-4 rounded-lg">
          <p className="text-sm text-gray-400">총 자산</p>
          <p className="text-2xl font-semibold text-white">{formatCurrency(totalAssets)}</p>
        </div>
        <div className="bg-gray-700 p-4 rounded-lg">
          <p className="text-sm text-gray-400">평가 손익</p>
          <p className={`text-2xl font-semibold ${profitColor}`}>{formatCurrency(profitAndLoss)}</p>
        </div>
        <div className="bg-gray-700 p-4 rounded-lg">
          <p className="text-sm text-gray-400">수익률</p>
          <p className={`text-2xl font-semibold ${profitColor}`}>{formatPercentage(rateOfReturn)}</p>
        </div>
      </div>
    </div>
  );
};

export default PortfolioSummary;