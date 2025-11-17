
export enum TransactionType {
  BUY = 'BUY',
  SELL = 'SELL',
}

export interface Transaction {
  id: number;
  type: TransactionType;
  shares: number;
  price: number;
  timestamp: Date;
}

export interface PriceData {
  time: number;
  price: number;
}
