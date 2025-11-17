import React, { useState, useEffect, useCallback } from 'react';
import { Transaction, TransactionType, PriceData } from './types';
import PortfolioSummary from './components/PortfolioSummary';
import TradeForm from './components/TradeForm';
import TransactionHistory from './components/TransactionHistory';
import StockChart from './components/StockChart';
import { getMarketAnalysis } from './services/geminiService';

const INITIAL_CASH = 10000000; // 1천만원
const INITIAL_STOCK_PRICE = 500000; // 50만원
const INITIAL_KOSPI_INDEX = 4000;
const KOSPI_MULTIPLIER = INITIAL_STOCK_PRICE / INITIAL_KOSPI_INDEX; // 125
const PRICE_UPDATE_INTERVAL = 2000; // 2 seconds
const MAX_PRICE_HISTORY = 30;

const App: React.FC = () => {
  const [cash, setCash] = useState<number>(INITIAL_CASH);
  const [shares, setShares] = useState<number>(0);
  const [stockPrice, setStockPrice] = useState<number>(INITIAL_STOCK_PRICE);
  const [kospiIndex, setKospiIndex] = useState<number>(INITIAL_KOSPI_INDEX);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [priceHistory, setPriceHistory] = useState<PriceData[]>([{ time: Date.now(), price: INITIAL_STOCK_PRICE }]);
  const [isPositiveChange, setIsPositiveChange] = useState<boolean>(true);
  const [aiAnalysis, setAiAnalysis] = useState<string>('');
  const [isAiLoading, setIsAiLoading] = useState<boolean>(false);
  const [trend, setTrend] = useState<number>(0); // For smoother price changes

  useEffect(() => {
    const interval = setInterval(() => {
      // A more balanced price movement algorithm to prevent long one-sided trends.
      
      // 1. Update the trend with a slightly larger random factor to allow for quicker shifts.
      // 2. Apply a stronger decay to the trend, making it return to neutral faster.
      let newTrend = trend + (Math.random() - 0.5) * 0.02; // Increased randomness
      newTrend *= 0.95; // Stronger decay (pulls back to 0 faster)
      setTrend(newTrend);

      setStockPrice(prevPrice => {
        // 3. Introduce a mean-reversion force. This gently pulls the price back towards its
        //    initial value if it strays too far, ensuring more balance over time.
        const distanceFromStart = prevPrice - INITIAL_STOCK_PRICE;
        const meanReversionForce = -distanceFromStart / (INITIAL_STOCK_PRICE * 50); // The divisor controls strength

        // 4. Combine trend, short-term random noise, and the mean-reversion force for the final price change.
        const randomNoise = (Math.random() - 0.5) * 0.008;
        const changePercent = newTrend + randomNoise + meanReversionForce;
        const changeAmount = prevPrice * changePercent;
        const newPrice = Math.max(1000, prevPrice + changeAmount); // Ensure price doesn't go below 1000
        
        setKospiIndex(newPrice / KOSPI_MULTIPLIER);
        setIsPositiveChange(newPrice >= prevPrice);

        setPriceHistory(prevHistory => {
            const newEntry = { time: Date.now(), price: newPrice };
            const updatedHistory = [...prevHistory, newEntry];
            if (updatedHistory.length > MAX_PRICE_HISTORY) {
                return updatedHistory.slice(updatedHistory.length - MAX_PRICE_HISTORY);
            }
            return updatedHistory;
        });
        
        return newPrice;
      });
    }, PRICE_UPDATE_INTERVAL);

    return () => clearInterval(interval);
  }, [trend]);

  const handleBuy = useCallback((amount: number) => {
    const cost = amount * stockPrice;
    if (cash >= cost) {
      setCash(prev => prev - cost);
      setShares(prev => prev + amount);
      const newTransaction: Transaction = {
        id: Date.now(),
        type: TransactionType.BUY,
        shares: amount,
        price: stockPrice,
        timestamp: new Date(),
      };
      setTransactions(prev => [...prev, newTransaction]);
    } else {
      alert("현금이 부족합니다.");
    }
  }, [stockPrice, cash]);

  const handleSell = useCallback((amount: number) => {
    if (shares >= amount) {
      const income = amount * stockPrice;
      setCash(prev => prev + income);
      setShares(prev => prev - amount);
      const newTransaction: Transaction = {
        id: Date.now(),
        type: TransactionType.SELL,
        shares: amount,
        price: stockPrice,
        timestamp: new Date(),
      };
      setTransactions(prev => [...prev, newTransaction]);
    } else {
      alert("보유 주식이 부족합니다.");
    }
  }, [stockPrice, shares]);
  
  const handleGetAIAnalysis = async () => {
    setIsAiLoading(true);
    setAiAnalysis('');
    try {
        const analysis = await getMarketAnalysis(priceHistory);
        setAiAnalysis(analysis);
    } catch (error) {
        setAiAnalysis("분석을 가져오는 데 실패했습니다.");
    } finally {
        setIsAiLoading(false);
    }
  };

  const lastPriceData = priceHistory.length > 1 ? priceHistory[priceHistory.length - 2] : null;
  const lastKospiIndex = lastPriceData ? lastPriceData.price / KOSPI_MULTIPLIER : INITIAL_KOSPI_INDEX;
  const kospiChange = kospiIndex - lastKospiIndex;
  const kospiPercentageChange = lastKospiIndex > 0 ? (kospiChange / lastKospiIndex) * 100 : 0;


  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="mb-8 text-center">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-600">
            KOSPI 모의 투자 시뮬레이터
          </h1>
          <p className="text-gray-400 mt-2">가상 KOSPI 지수 4,000을 기준으로, 1주당 500,000원에 투자를 시작합니다.</p>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-gray-800 p-6 rounded-xl shadow-lg">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-2xl font-bold text-cyan-400">가상 KOSPI 지수</h2>
                    <div className="text-right">
                        <p className={`text-3xl font-bold ${isPositiveChange ? 'text-green-400' : 'text-red-400'}`}>
                            {kospiIndex.toFixed(2)}
                        </p>
                        <p className={`text-sm ${isPositiveChange ? 'text-green-400' : 'text-red-400'}`}>
                           {isPositiveChange ? <i className="fas fa-caret-up"></i> : <i className="fas fa-caret-down"></i>} 
                           {kospiChange.toFixed(2)} ({kospiPercentageChange.toFixed(2)}%)
                        </p>
                    </div>
                </div>
                <StockChart data={priceHistory} isPositiveChange={isPositiveChange} />
            </div>
            <PortfolioSummary cash={cash} shares={shares} stockPrice={stockPrice} initialCash={INITIAL_CASH} />
             <div className="bg-gray-800 p-6 rounded-xl shadow-lg">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-2xl font-bold text-cyan-400">Gemini AI 시장 분석</h2>
                    <button 
                        onClick={handleGetAIAnalysis}
                        disabled={isAiLoading}
                        className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded-md transition duration-300 disabled:bg-purple-900 disabled:cursor-not-allowed">
                        {isAiLoading ? '분석 중...' : '분석 요청'}
                    </button>
                </div>
                {isAiLoading && <div className="text-center p-4"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-400 mx-auto"></div></div>}
                {aiAnalysis && <div className="text-gray-300 whitespace-pre-wrap bg-gray-700 p-4 rounded-md">{aiAnalysis}</div>}
            </div>
          </div>

          <div className="space-y-8">
            <TradeForm stockPrice={stockPrice} cash={cash} shares={shares} onBuy={handleBuy} onSell={handleSell} />
            <TransactionHistory transactions={transactions} />
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
