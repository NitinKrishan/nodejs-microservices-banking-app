import { Router, Request, Response, NextFunction } from 'express';
import CustomerService from '../services/CustomerService';

const router = Router();

// Add customer
router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const customer = CustomerService.createCustomer(req.body);
    res.status(201).json({
      status: 'success',
      data: customer
    });
  } catch (error) {
    next(error);
  }
});

// Get all customers
router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const customers = CustomerService.getAllCustomers();
    res.status(200).json({
      status: 'success',
      count: customers.length,
      data: customers
    });
  } catch (error) {
    next(error);
  }
});

// Get single customer
router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const customer = CustomerService.getCustomerById(req.params.id);
    res.status(200).json({
      status: 'success',
      data: customer
    });
  } catch (error) {
    next(error);
  }
});

// Update customer
router.put('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const customer = CustomerService.updateCustomer(req.params.id, req.body);
    res.status(200).json({
      status: 'success',
      data: customer
    });
  } catch (error) {
    next(error);
  }
});

// Delete customer
router.delete('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    CustomerService.deleteCustomer(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

// Validate customer (for other services)
router.get('/validate/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const isValid = CustomerService.validateCustomer(req.params.id);
    res.status(200).json({
      status: 'success',
      isValid
    });
  } catch (error) {
    next(error);
  }
});

export default router;

