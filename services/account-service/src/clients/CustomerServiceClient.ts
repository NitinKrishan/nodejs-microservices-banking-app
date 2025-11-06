import axios from 'axios';

export class CustomerServiceClient {
  private serviceRegistryUrl: string;
  private customerServiceUrl: string | null;

  constructor() {
    this.serviceRegistryUrl = 'http://localhost:8761';
    this.customerServiceUrl = null;
  }

  private async getCustomerServiceUrl(): Promise<string> {
    if (this.customerServiceUrl) {
      return this.customerServiceUrl;
    }

    try {
      // Try to get service URL from registry
      const response = await axios.get(
        `${this.serviceRegistryUrl}/registry/services/customer-service`
      );

      const instances = response.data.instances;
      if (instances && instances.length > 0) {
        const instance = instances[0];
        this.customerServiceUrl = `http://${instance.host}:${instance.port}`;
        return this.customerServiceUrl;
      }
    } catch (error) {
      console.log('Service registry not available, using default URL');
    }

    // Fallback to default
    this.customerServiceUrl = 'http://localhost:3001';
    return this.customerServiceUrl;
  }

  async validateCustomer(customerId: string): Promise<boolean> {
    try {
      const baseUrl = await this.getCustomerServiceUrl();
      const response = await axios.get(
        `${baseUrl}/customers/validate/${customerId}`
      );
      return response.data.isValid;
    } catch (error) {
      console.error('Failed to validate customer:', error);
      return false;
    }
  }

  async getCustomer(customerId: string): Promise<any> {
    try {
      const baseUrl = await this.getCustomerServiceUrl();
      const response = await axios.get(`${baseUrl}/customers/${customerId}`);
      return response.data.data;
    } catch (error) {
      console.error('Failed to fetch customer:', error);
      throw error;
    }
  }
}

