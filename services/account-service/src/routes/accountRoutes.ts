import { Router, Request, Response, NextFunction } from 'express';
import AccountService from '../services/AccountService';

const router = Router();

// Create account
router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const account = await AccountService.createAccount(req.body);
    res.status(201).json({
      status: 'success',
      data: account
    });
  } catch (error) {
    next(error);
  }
});

// Add money to account
router.post('/deposit', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await AccountService.addMoney(req.body);
    res.status(200).json({
      status: 'success',
      data: result
    });
  } catch (error) {
    next(error);
  }
});

// Withdraw money from account
router.post('/withdraw', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await AccountService.withdrawMoney(req.body);
    res.status(200).json({
      status: 'success',
      data: result
    });
  } catch (error) {
    next(error);
  }
});

// Get account details (with customer info)
router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const details = await AccountService.getAccountDetails(req.params.id);
    res.status(200).json({
      status: 'success',
      data: details
    });
  } catch (error) {
    next(error);
  }
});

// Get account by customer ID
router.get('/customer/:customerId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const account = AccountService.getAccountByCustomerId(req.params.customerId);
    if (!account) {
      return res.status(404).json({
        status: 'error',
        message: 'Account not found for this customer'
      });
    }
    res.status(200).json({
      status: 'success',
      data: account
    });
  } catch (error) {
    next(error);
  }
});

// Delete account
router.delete('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    AccountService.deleteAccount(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

// Delete account by customer ID (internal endpoint for customer deletion)
router.delete('/customer/:customerId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    AccountService.deleteAccountByCustomerId(req.params.customerId);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

export default router;

