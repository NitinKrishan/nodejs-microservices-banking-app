import axios from 'axios';

export class ServiceRegistry {
  private registryUrl: string;
  private serviceName: string;
  private servicePort: number;
  private heartbeatInterval?: NodeJS.Timeout;

  constructor(registryUrl: string, serviceName: string, servicePort: number) {
    this.registryUrl = registryUrl;
    this.serviceName = serviceName;
    this.servicePort = servicePort;
  }

  async register(): Promise<void> {
    try {
      await axios.post(`${this.registryUrl}/registry/register`, {
        name: this.serviceName,
        host: 'localhost',
        port: this.servicePort,
        healthCheckUrl: `http://localhost:${this.servicePort}/health`
      });
      
      console.log(`Service ${this.serviceName} registered successfully`);
      
      // Start heartbeat
      this.startHeartbeat();
    } catch (error) {
      console.error('Failed to register service:', error);
    }
  }

  async deregister(): Promise<void> {
    try {
      if (this.heartbeatInterval) {
        clearInterval(this.heartbeatInterval);
      }

      await axios.delete(`${this.registryUrl}/registry/deregister`, {
        data: {
          name: this.serviceName,
          host: 'localhost',
          port: this.servicePort
        }
      });
      
      console.log(`Service ${this.serviceName} deregistered successfully`);
    } catch (error) {
      console.error('Failed to deregister service:', error);
    }
  }

  private startHeartbeat(): void {
    this.heartbeatInterval = setInterval(async () => {
      try {
        await axios.put(`${this.registryUrl}/registry/heartbeat`, {
          name: this.serviceName,
          host: 'localhost',
          port: this.servicePort
        });
      } catch (error) {
        console.error('Heartbeat failed:', error);
      }
    }, 30000); // Every 30 seconds
  }
}

