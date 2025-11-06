import express, { Request, Response } from 'express';
import cors from 'cors';

const app = express();
const PORT = 8761;

app.use(cors());
app.use(express.json());

interface ServiceInstance {
  name: string;
  host: string;
  port: number;
  healthCheckUrl: string;
  registeredAt: Date;
  lastHeartbeat: Date;
}

const serviceRegistry: Map<string, ServiceInstance[]> = new Map();

// Register a service
app.post('/registry/register', (req: Request, res: Response) => {
  try {
    const { name, host, port, healthCheckUrl } = req.body;

    if (!name || !host || !port) {
      return res.status(400).json({
        error: 'Missing required fields: name, host, port'
      });
    }

    const instance: ServiceInstance = {
      name,
      host,
      port,
      healthCheckUrl: healthCheckUrl || `http://${host}:${port}/health`,
      registeredAt: new Date(),
      lastHeartbeat: new Date()
    };

    const instances = serviceRegistry.get(name) || [];
    
    // Check if instance already exists
    const existingIndex = instances.findIndex(
      i => i.host === host && i.port === port
    );

    if (existingIndex >= 0) {
      instances[existingIndex] = instance;
    } else {
      instances.push(instance);
    }

    serviceRegistry.set(name, instances);

    console.log(`Service registered: ${name} at ${host}:${port}`);
    res.status(200).json({
      message: 'Service registered successfully',
      instance
    });
  } catch (error) {
    console.error('Error registering service:', error);
    res.status(500).json({
      error: 'Internal server error during registration'
    });
  }
});

// Heartbeat endpoint
app.put('/registry/heartbeat', (req: Request, res: Response) => {
  try {
    const { name, host, port } = req.body;

    const instances = serviceRegistry.get(name);
    if (!instances) {
      return res.status(404).json({ error: 'Service not found' });
    }

    const instance = instances.find(i => i.host === host && i.port === port);
    if (!instance) {
      return res.status(404).json({ error: 'Instance not found' });
    }

    instance.lastHeartbeat = new Date();
    res.status(200).json({ message: 'Heartbeat received' });
  } catch (error) {
    console.error('Error processing heartbeat:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get all instances of a service
app.get('/registry/services/:name', (req: Request, res: Response) => {
  try {
    const { name } = req.params;
    const instances = serviceRegistry.get(name);

    if (!instances || instances.length === 0) {
      return res.status(404).json({
        error: `No instances found for service: ${name}`
      });
    }

    // Filter out stale instances (no heartbeat in last 60 seconds)
    const now = new Date().getTime();
    const activeInstances = instances.filter(
      i => now - i.lastHeartbeat.getTime() < 60000
    );

    res.status(200).json({ instances: activeInstances });
  } catch (error) {
    console.error('Error fetching service:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get all registered services
app.get('/registry/services', (req: Request, res: Response) => {
  try {
    const allServices: any = {};
    serviceRegistry.forEach((instances, name) => {
      const now = new Date().getTime();
      const activeInstances = instances.filter(
        i => now - i.lastHeartbeat.getTime() < 60000
      );
      if (activeInstances.length > 0) {
        allServices[name] = activeInstances;
      }
    });

    res.status(200).json({ services: allServices });
  } catch (error) {
    console.error('Error fetching services:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Deregister a service
app.delete('/registry/deregister', (req: Request, res: Response) => {
  try {
    const { name, host, port } = req.body;

    const instances = serviceRegistry.get(name);
    if (!instances) {
      return res.status(404).json({ error: 'Service not found' });
    }

    const filteredInstances = instances.filter(
      i => !(i.host === host && i.port === port)
    );

    if (filteredInstances.length === 0) {
      serviceRegistry.delete(name);
    } else {
      serviceRegistry.set(name, filteredInstances);
    }

    console.log(`Service deregistered: ${name} at ${host}:${port}`);
    res.status(200).json({ message: 'Service deregistered successfully' });
  } catch (error) {
    console.error('Error deregistering service:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Health check
app.get('/health', (req: Request, res: Response) => {
  res.status(200).json({ status: 'UP', service: 'service-registry' });
});

app.listen(PORT, () => {
  console.log(`Service Registry running on port ${PORT}`);
  console.log(`Registry URL: http://localhost:${PORT}`);
});

