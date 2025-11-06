import { v4 as uuidv4 } from 'uuid';
import {
  Account,
  Transaction,
  CreateAccountDTO,
  AddMoneyDTO,
  WithdrawMoneyDTO
} from '../models/Account';
import { AppError } from '../utils/errorHandler';
import { CustomerServiceClient } from '../clients/CustomerServiceClient';

class AccountService {
  private accounts: Map<string, Account> = new Map();
  private transactions: Map<string, Transaction[]> = new Map();
  private customerServiceClient: CustomerServiceClient;

  constructor() {
    this.customerServiceClient = new CustomerServiceClient();
  }

  // Create account
  async createAccount(data: CreateAccountDTO): Promise<Account> {
    // Validate customer exists
    const isValidCustomer = await this.customerServiceClient.validateCustomer(
      data.customerId
    );

    if (!isValidCustomer) {
      throw new AppError('Customer not found or invalid', 404);
    }

    // Check if customer already has an account
    const existingAccount = Array.from(this.accounts.values()).find(
      a => a.customerId === data.customerId
    );

    if (existingAccount) {
      throw new AppError('Customer already has an account', 400);
    }

    const initialDeposit = data.initialDeposit || 0;
    
    if (initialDeposit < 0) {
      throw new AppError('Initial deposit cannot be negative', 400);
    }

    const account: Account = {
      id: uuidv4(),
      customerId: data.customerId,
      accountNumber: this.generateAccountNumber(),
      balance: initialDeposit,
      accountType: data.accountType,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.accounts.set(account.id, account);
    this.transactions.set(account.id, []);

    // Record initial deposit if any
    if (initialDeposit > 0) {
      const transaction = this.createTransaction(
        account.id,
        'DEPOSIT',
        initialDeposit,
        initialDeposit,
        'Initial deposit'
      );
      this.transactions.get(account.id)!.push(transaction);
    }

    return account;
  }

  // Add money to account
  async addMoney(data: AddMoneyDTO): Promise<{ account: Account; transaction: Transaction }> {
    // Validate customer
    const isValidCustomer = await this.customerServiceClient.validateCustomer(
      data.customerId
    );

    if (!isValidCustomer) {
      throw new AppError('Customer not found or invalid', 404);
    }

    const account = this.accounts.get(data.accountId);
    if (!account) {
      throw new AppError('Account not found', 404);
    }

    // Verify account belongs to customer
    if (account.customerId !== data.customerId) {
      throw new AppError('Account does not belong to this customer', 403);
    }

    if (data.amount <= 0) {
      throw new AppError('Amount must be greater than zero', 400);
    }

    if (data.amount > 100000) {
      throw new AppError('Transaction amount exceeds maximum limit', 400);
    }

    // Update balance
    account.balance += data.amount;
    account.updatedAt = new Date();

    // Record transaction
    const transaction = this.createTransaction(
      account.id,
      'DEPOSIT',
      data.amount,
      account.balance,
      data.description || 'Deposit'
    );

    this.transactions.get(account.id)!.push(transaction);

    return { account, transaction };
  }

  // Withdraw money from account
  async withdrawMoney(data: WithdrawMoneyDTO): Promise<{ account: Account; transaction: Transaction }> {
    // Validate customer
    const isValidCustomer = await this.customerServiceClient.validateCustomer(
      data.customerId
    );

    if (!isValidCustomer) {
      throw new AppError('Customer not found or invalid', 404);
    }

    const account = this.accounts.get(data.accountId);
    if (!account) {
      throw new AppError('Account not found', 404);
    }

    // Verify account belongs to customer
    if (account.customerId !== data.customerId) {
      throw new AppError('Account does not belong to this customer', 403);
    }

    if (data.amount <= 0) {
      throw new AppError('Amount must be greater than zero', 400);
    }

    if (data.amount > 100000) {
      throw new AppError('Transaction amount exceeds maximum limit', 400);
    }

    if (account.balance < data.amount) {
      throw new AppError('Insufficient balance', 400);
    }

    // Update balance
    account.balance -= data.amount;
    account.updatedAt = new Date();

    // Record transaction
    const transaction = this.createTransaction(
      account.id,
      'WITHDRAWAL',
      data.amount,
      account.balance,
      data.description || 'Withdrawal'
    );

    this.transactions.get(account.id)!.push(transaction);

    return { account, transaction };
  }

  // Get account details with customer information
  async getAccountDetails(accountId: string): Promise<any> {
    const account = this.accounts.get(accountId);
    if (!account) {
      throw new AppError('Account not found', 404);
    }

    // Fetch customer details
    let customerDetails = null;
    try {
      customerDetails = await this.customerServiceClient.getCustomer(
        account.customerId
      );
    } catch (error) {
      console.error('Failed to fetch customer details:', error);
    }

    const transactions = this.transactions.get(accountId) || [];

    return {
      account,
      customer: customerDetails,
      transactions: transactions.slice(-10) // Last 10 transactions
    };
  }

  // Get account by customer ID
  getAccountByCustomerId(customerId: string): Account | undefined {
    return Array.from(this.accounts.values()).find(
      a => a.customerId === customerId
    );
  }

  // Delete account
  deleteAccount(accountId: string): void {
    const account = this.accounts.get(accountId);
    if (!account) {
      throw new AppError('Account not found', 404);
    }

    this.accounts.delete(accountId);
    this.transactions.delete(accountId);
  }

  // Delete account by customer ID (for customer deletion)
  deleteAccountByCustomerId(customerId: string): void {
    const account = this.getAccountByCustomerId(customerId);
    if (account) {
      this.deleteAccount(account.id);
    }
  }

  // Helper methods
  private generateAccountNumber(): string {
    const timestamp = Date.now().toString();
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return `ACC${timestamp.slice(-8)}${random}`;
  }

  private createTransaction(
    accountId: string,
    type: 'DEPOSIT' | 'WITHDRAWAL',
    amount: number,
    balanceAfter: number,
    description: string
  ): Transaction {
    return {
      id: uuidv4(),
      accountId,
      type,
      amount,
      balanceAfter,
      timestamp: new Date(),
      description
    };
  }
}

export default new AccountService();

