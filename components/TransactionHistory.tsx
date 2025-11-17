
import React from 'react';
import { Transaction, TransactionType } from '../types';

interface TransactionHistoryProps {
  transactions: Transaction[];
}

const TransactionHistory: React.FC<TransactionHistoryProps> = ({ transactions }) => {
  return (
    <div className="bg-gray-800 p-6 rounded-xl shadow-lg">
      <h2 className="text-2xl font-bold text-cyan-400 mb-4">거래 내역</h2>
      <div className="h-64 overflow-y-auto pr-2">
        {transactions.length === 0 ? (
          <p className="text-gray-400 text-center pt-8">거래 내역이 없습니다.</p>
        ) : (
          <ul className="space-y-3">
            {[...transactions].reverse().map((tx) => (
              <li key={tx.id} className="flex justify-between items-center bg-gray-700 p-3 rounded-md">
                <div>
                  <span
                    className={`font-bold ${tx.type === TransactionType.BUY ? 'text-red-500' : 'text-blue-500'}`}
                  >
                    {tx.type === TransactionType.BUY ? '매수' : '매도'}
                  </span>
                  <span className="ml-3 text-white">{tx.shares}주</span>
                </div>
                <div className="text-right">
                  <p className="font-mono text-sm text-gray-300">
                    ₩{tx.price.toLocaleString()}
                  </p>
                  <p className="text-xs text-gray-500">
                    {tx.timestamp.toLocaleTimeString()}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default TransactionHistory;
