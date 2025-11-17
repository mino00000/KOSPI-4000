
import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import type { PriceData } from '../types';

interface StockChartProps {
  data: PriceData[];
  isPositiveChange: boolean;
}

const StockChart: React.FC<StockChartProps> = ({ data, isPositiveChange }) => {
  if (data.length === 0) {
    return <div className="h-64 flex items-center justify-center text-gray-500">가격 데이터 로딩 중...</div>;
  }

  const chartColor = isPositiveChange ? '#4ade80' : '#f87171'; // green-400 or red-400
  const gradientId = isPositiveChange ? 'positiveGradient' : 'negativeGradient';

  return (
    <ResponsiveContainer width="100%" height={250}>
      <AreaChart
        data={data}
        margin={{
          top: 5, right: 20, left: 20, bottom: 5,
        }}
      >
        <defs>
          <linearGradient id="positiveGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#4ade80" stopOpacity={0.8}/>
            <stop offset="95%" stopColor="#4ade80" stopOpacity={0}/>
          </linearGradient>
          <linearGradient id="negativeGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#f87171" stopOpacity={0.8}/>
            <stop offset="95%" stopColor="#f87171" stopOpacity={0}/>
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#4a5568" strokeOpacity={0.5} />
        <XAxis 
          dataKey="time" 
          tick={{ fill: '#a0aec0' }} 
          tickFormatter={(timestamp) => new Date(timestamp).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', second: '2-digit'})}
          type="number"
          domain={['dataMin', 'dataMax']}
        />
        <YAxis 
          domain={['dataMin - (dataMax - dataMin) * 0.1', 'dataMax + (dataMax - dataMin) * 0.1']}
          tick={{ fill: '#a0aec0' }} 
          tickFormatter={(value) => `₩${Number(Math.round(Number(value)/100)*100).toLocaleString()}`} 
          width={80}
          allowDataOverflow={true}
        />
        <Tooltip
          contentStyle={{ backgroundColor: '#2d3748', border: 'none', borderRadius: '0.5rem' }}
          labelStyle={{ color: '#e2e8f0' }}
          formatter={(value: number) => [`₩${Math.round(value).toLocaleString()}`, '가격']}
          labelFormatter={(timestamp) => new Date(timestamp).toLocaleString('ko-KR')}
        />
        <Area 
          type="monotone" 
          dataKey="price" 
          stroke={chartColor} 
          strokeWidth={2} 
          fillOpacity={1} 
          fill={`url(#${gradientId})`}
          dot={false}
          isAnimationActive={true}
          animationDuration={500}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
};

export default StockChart;
