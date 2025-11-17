
import { GoogleGenAI } from "@google/genai";
import type { PriceData } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  // This is a fallback for development environments where the key might not be set.
  // In a production environment, the key is expected to be present.
  console.warn("API_KEY is not set. AI features will be disabled.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

export const getMarketAnalysis = async (priceHistory: PriceData[]): Promise<string> => {
  if (!API_KEY) {
    return "AI 분석을 사용하려면 API 키가 필요합니다. 환경 변수를 확인해주세요.";
  }
  
  const formattedHistory = priceHistory.map(p => `시간 ${new Date(p.time).toLocaleTimeString('ko-KR')}: ${Math.round(p.price).toLocaleString()}원`).join(', ');

  const prompt = `
  당신은 전문 주식 시장 분석가입니다. 다음은 가상 KOSPI 주식의 최근 가격 변동 기록입니다:
  ${formattedHistory}

  이 데이터를 바탕으로, 현재 시장 상황에 대한 간결하고 초보 투자자가 이해하기 쉬운 분석을 제공해주세요. 
  분석에는 다음 내용이 포함되어야 합니다:
  1. 현재 가격 추세 (상승, 하락, 또는 횡보)
  2. 잠재적인 단기 전망
  3. 투자자를 위한 간단한 조언 (예: '신중한 접근이 필요해 보입니다', '긍정적인 신호가 보입니다' 등)

  주의: 이것은 실제 금융 조언이 아닌, 모의 데이터를 기반으로 한 교육용 분석입니다.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Error fetching AI analysis:", error);
    return "AI 분석을 가져오는 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.";
  }
};
