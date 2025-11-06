import express, { Application } from 'express';
import cors from 'cors';
import axios from 'axios';
import customerRoutes from './routes/customerRoutes';
import { errorHandler } from './utils/errorHandler';
import { ServiceRegistry } from './utils/serviceRegistry';

const app: Application = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/customers', customerRoutes);

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'UP', service: 'customer-service' });
});

// Error handler middleware (must be last)
app.use(errorHandler);

// Configuration
const CONFIG_SERVICE_URL = 'http://localhost:8888';
const SERVICE_REGISTRY_URL = 'http://localhost:8761';

// Start server with configuration
async function startServer() {
  try {
    // Fetch configuration
    let PORT = 3001;
    let serviceRegistryUrl = SERVICE_REGISTRY_URL;

    try {
      const configResponse = await axios.get(
        `${CONFIG_SERVICE_URL}/config/customer-service`
      );
      PORT = configResponse.data.config.port;
      serviceRegistryUrl = configResponse.data.config.serviceRegistryUrl;
      console.log('Configuration loaded from config service');
    } catch (error) {
      console.log('Using default configuration');
    }

    // Start server
    app.listen(PORT, async () => {
      console.log(`Customer Service running on port ${PORT}`);

      // Register with service registry
      try {
        const registry = new ServiceRegistry(
          serviceRegistryUrl,
          'customer-service',
          PORT
        );
        await registry.register();

        // Graceful shutdown
        process.on('SIGTERM', async () => {
          console.log('SIGTERM received, deregistering service...');
          await registry.deregister();
          process.exit(0);
        });

        process.on('SIGINT', async () => {
          console.log('SIGINT received, deregistering service...');
          await registry.deregister();
          process.exit(0);
        });
      } catch (error) {
        console.log('Service registry not available, continuing without registration');
      }
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();

