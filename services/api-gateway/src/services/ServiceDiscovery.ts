import axios from 'axios';

interface ServiceInstance {
  name: string;
  host: string;
  port: number;
  healthCheckUrl: string;
}

export class ServiceDiscovery {
  private registryUrl: string;
  private serviceCache: Map<string, { url: string; lastUpdated: number }>;
  private cacheTimeout: number = 30000; // 30 seconds

  constructor(registryUrl: string) {
    this.registryUrl = registryUrl;
    this.serviceCache = new Map();
  }

  async getServiceUrl(serviceName: string): Promise<string> {
    // Check cache first
    const cached = this.serviceCache.get(serviceName);
    const now = Date.now();

    if (cached && now - cached.lastUpdated < this.cacheTimeout) {
      return cached.url;
    }

    try {
      // Fetch from service registry
      const response = await axios.get(
        `${this.registryUrl}/registry/services/${serviceName}`
      );

      const instances: ServiceInstance[] = response.data.instances;
      
      if (!instances || instances.length === 0) {
        throw new Error(`No instances found for service: ${serviceName}`);
      }

      // Simple load balancing - pick first instance
      const instance = instances[0];
      const serviceUrl = `http://${instance.host}:${instance.port}`;

      // Update cache
      this.serviceCache.set(serviceName, {
        url: serviceUrl,
        lastUpdated: now
      });

      return serviceUrl;
    } catch (error) {
      console.error(`Failed to discover service ${serviceName}:`, error);
      
      // Try to return cached value even if expired
      if (cached) {
        console.log(`Using expired cache for ${serviceName}`);
        return cached.url;
      }

      throw new Error(`Service ${serviceName} not available`);
    }
  }

  clearCache(serviceName?: string): void {
    if (serviceName) {
      this.serviceCache.delete(serviceName);
    } else {
      this.serviceCache.clear();
    }
  }
}

