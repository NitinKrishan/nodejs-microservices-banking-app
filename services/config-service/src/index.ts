import express, { Request, Response } from 'express';
import cors from 'cors';
import { configurations } from './configurations';

const app = express();
const PORT = 8888;

app.use(cors());
app.use(express.json());

// Get configuration for a specific service
app.get('/config/:serviceName', (req: Request, res: Response) => {
  try {
    const { serviceName } = req.params;
    const config = configurations[serviceName];

    if (!config) {
      return res.status(404).json({
        error: `Configuration not found for service: ${serviceName}`
      });
    }

    res.status(200).json({
      service: serviceName,
      config
    });
  } catch (error) {
    console.error('Error fetching configuration:', error);
    res.status(500).json({
      error: 'Internal server error while fetching configuration'
    });
  }
});

// Get all configurations
app.get('/config', (req: Request, res: Response) => {
  try {
    res.status(200).json({ configurations });
  } catch (error) {
    console.error('Error fetching configurations:', error);
    res.status(500).json({
      error: 'Internal server error while fetching configurations'
    });
  }
});

// Health check
app.get('/health', (req: Request, res: Response) => {
  res.status(200).json({ status: 'UP', service: 'config-service' });
});

app.listen(PORT, () => {
  console.log(`Config Service running on port ${PORT}`);
  console.log(`Config URL: http://localhost:${PORT}`);
});

