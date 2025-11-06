export interface Account {
  id: string;
  customerId: string;
  accountNumber: string;
  balance: number;
  accountType: 'SAVINGS' | 'CURRENT';
  createdAt: Date;
  updatedAt: Date;
}

export interface Transaction {
  id: string;
  accountId: string;
  type: 'DEPOSIT' | 'WITHDRAWAL';
  amount: number;
  balanceAfter: number;
  timestamp: Date;
  description: string;
}

export interface CreateAccountDTO {
  customerId: string;
  accountType: 'SAVINGS' | 'CURRENT';
  initialDeposit?: number;
}

export interface AddMoneyDTO {
  customerId: string;
  accountId: string;
  amount: number;
  description?: string;
}

export interface WithdrawMoneyDTO {
  customerId: string;
  accountId: string;
  amount: number;
  description?: string;
}

