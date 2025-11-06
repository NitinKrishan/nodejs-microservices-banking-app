import express, { Application } from 'express';
import cors from 'cors';
import axios from 'axios';
import gatewayRoutes from './routes/gatewayRoutes';
import { errorHandler } from './middleware/errorHandler';
import { requestLogger } from './middleware/requestLogger';

const app: Application = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(requestLogger);

// Routes
app.use('/api', gatewayRoutes);

// Welcome endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Banking Microservices API Gateway',
    version: '1.0.0',
    endpoints: {
      customers: '/api/customers',
      accounts: '/api/accounts'
    }
  });
});

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'UP', service: 'api-gateway' });
});

// Error handler middleware (must be last)
app.use(errorHandler);

// Configuration
const CONFIG_SERVICE_URL = 'http://localhost:8888';

// Start server with configuration
async function startServer() {
  try {
    // Fetch configuration
    let PORT = 8080;

    try {
      const configResponse = await axios.get(
        `${CONFIG_SERVICE_URL}/config/api-gateway`
      );
      PORT = configResponse.data.config.port;
      console.log('Configuration loaded from config service');
    } catch (error) {
      console.log('Using default configuration');
    }

    // Start server
    app.listen(PORT, () => {
      console.log(`API Gateway running on port ${PORT}`);
      console.log(`Gateway URL: http://localhost:${PORT}`);
      console.log('\nAvailable endpoints:');
      console.log('- Customer Management: http://localhost:' + PORT + '/api/customers');
      console.log('- Account Management: http://localhost:' + PORT + '/api/accounts');
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();

