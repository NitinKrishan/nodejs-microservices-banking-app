import { Router, Request, Response, NextFunction } from 'express';
import axios from 'axios';
import { ServiceDiscovery } from '../services/ServiceDiscovery';
import { AppError } from '../middleware/errorHandler';

const router = Router();
const serviceDiscovery = new ServiceDiscovery('http://localhost:8761');

// Proxy function to forward requests to microservices
async function proxyRequest(
  req: Request,
  res: Response,
  next: NextFunction,
  serviceName: string,
  path: string
) {
  try {
    const serviceUrl = await serviceDiscovery.getServiceUrl(serviceName);
    const targetUrl = `${serviceUrl}${path}`;

    console.log(`Proxying ${req.method} request to: ${targetUrl}`);

    const response = await axios({
      method: req.method,
      url: targetUrl,
      data: req.body,
      headers: {
        'Content-Type': 'application/json'
      },
      validateStatus: () => true // Accept any status code
    });

    res.status(response.status).json(response.data);
  } catch (error: any) {
    console.error('Proxy error:', error.message);
    
    if (error.response) {
      return res.status(error.response.status).json(error.response.data);
    }
    
    next(new AppError(`Service ${serviceName} unavailable`, 503));
  }
}

// Customer Service Routes
router.post('/customers', (req: Request, res: Response, next: NextFunction) => {
  proxyRequest(req, res, next, 'customer-service', '/customers');
});

router.get('/customers', (req: Request, res: Response, next: NextFunction) => {
  proxyRequest(req, res, next, 'customer-service', '/customers');
});

router.get('/customers/:id', (req: Request, res: Response, next: NextFunction) => {
  proxyRequest(req, res, next, 'customer-service', `/customers/${req.params.id}`);
});

router.put('/customers/:id', (req: Request, res: Response, next: NextFunction) => {
  proxyRequest(req, res, next, 'customer-service', `/customers/${req.params.id}`);
});

router.delete('/customers/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const customerId = req.params.id;

    // First, delete customer's account if exists
    try {
      const accountServiceUrl = await serviceDiscovery.getServiceUrl('account-service');
      await axios.delete(`${accountServiceUrl}/accounts/customer/${customerId}`, {
        validateStatus: () => true
      });
      console.log(`Deleted account for customer ${customerId}`);
    } catch (error) {
      console.log('No account found or account service unavailable');
    }

    // Then delete the customer
    await proxyRequest(req, res, next, 'customer-service', `/customers/${customerId}`);
  } catch (error) {
    next(error);
  }
});

// Account Service Routes
router.post('/accounts', (req: Request, res: Response, next: NextFunction) => {
  proxyRequest(req, res, next, 'account-service', '/accounts');
});

router.post('/accounts/deposit', (req: Request, res: Response, next: NextFunction) => {
  proxyRequest(req, res, next, 'account-service', '/accounts/deposit');
});

router.post('/accounts/withdraw', (req: Request, res: Response, next: NextFunction) => {
  proxyRequest(req, res, next, 'account-service', '/accounts/withdraw');
});

router.get('/accounts/:id', (req: Request, res: Response, next: NextFunction) => {
  proxyRequest(req, res, next, 'account-service', `/accounts/${req.params.id}`);
});

router.get('/accounts/customer/:customerId', (req: Request, res: Response, next: NextFunction) => {
  proxyRequest(req, res, next, 'account-service', `/accounts/customer/${req.params.customerId}`);
});

router.delete('/accounts/:id', (req: Request, res: Response, next: NextFunction) => {
  proxyRequest(req, res, next, 'account-service', `/accounts/${req.params.id}`);
});

export default router;

