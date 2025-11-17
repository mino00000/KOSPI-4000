
import React, { useState, useMemo } from 'react';

interface TradeFormProps {
  stockPrice: number;
  cash: number;
  shares: number;
  onBuy: (amount: number) => void;
  onSell: (amount: number) => void;
}

const TradeForm: React.FC<TradeFormProps> = ({ stockPrice, cash, shares, onBuy, onSell }) => {
  const [amount, setAmount] = useState<string>('1');

  const maxBuyableShares = useMemo(() => Math.floor(cash / stockPrice), [cash, stockPrice]);
  const tradeAmount = parseInt(amount, 10) || 0;

  const handleBuy = () => {
    if (tradeAmount > 0) onBuy(tradeAmount);
  };

  const handleSell = () => {
    if (tradeAmount > 0) onSell(tradeAmount);
  };

  return (
    <div className="bg-gray-800 p-6 rounded-xl shadow-lg">
      <h2 className="text-2xl font-bold text-cyan-400 mb-4">주문</h2>
      <div className="mb-4">
        <label htmlFor="shares-amount" className="block text-sm font-medium text-gray-300 mb-2">주문 수량</label>
        <div className="relative">
          <input
            type="number"
            id="shares-amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            min="1"
            className="w-full bg-gray-700 border border-gray-600 rounded-md py-2 px-4 text-white focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
            placeholder="수량을 입력하세요"
          />
        </div>
        <p className="text-xs text-gray-400 mt-2">
          최대 매수 가능: <span className="font-bold text-green-400">{maxBuyableShares.toLocaleString()}주</span> / 
          최대 매도 가능: <span className="font-bold text-red-400">{shares.toLocaleString()}주</span>
        </p>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <button
          onClick={handleBuy}
          disabled={tradeAmount <= 0 || tradeAmount > maxBuyableShares}
          className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-4 rounded-md transition duration-300 disabled:bg-red-900 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <i className="fas fa-arrow-up mr-2"></i>매수
        </button>
        <button
          onClick={handleSell}
          disabled={tradeAmount <= 0 || tradeAmount > shares}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-md transition duration-300 disabled:bg-blue-900 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <i className="fas fa-arrow-down mr-2"></i>매도
        </button>
      </div>
    </div>
  );
};

export default TradeForm;
