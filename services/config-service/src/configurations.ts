interface ServiceConfig {
  [key: string]: any;
}

interface Configurations {
  [serviceName: string]: ServiceConfig;
}

export const configurations: Configurations = {
  'customer-service': {
    port: 3001,
    serviceName: 'customer-service',
    serviceRegistryUrl: 'http://localhost:8761',
    database: {
      type: 'in-memory',
      name: 'customer_db'
    },
    logging: {
      level: 'info',
      enabled: true
    },
    retry: {
      maxAttempts: 3,
      delayMs: 1000
    }
  },
  'account-service': {
    port: 3002,
    serviceName: 'account-service',
    serviceRegistryUrl: 'http://localhost:8761',
    customerServiceUrl: 'customer-service',
    database: {
      type: 'in-memory',
      name: 'account_db'
    },
    logging: {
      level: 'info',
      enabled: true
    },
    retry: {
      maxAttempts: 3,
      delayMs: 1000
    },
    limits: {
      minBalance: 0,
      maxTransactionAmount: 100000
    }
  },
  'api-gateway': {
    port: 8080,
    serviceName: 'api-gateway',
    serviceRegistryUrl: 'http://localhost:8761',
    routes: {
      customer: {
        serviceName: 'customer-service',
        path: '/api/customers'
      },
      account: {
        serviceName: 'account-service',
        path: '/api/accounts'
      }
    },
    logging: {
      level: 'info',
      enabled: true
    },
    cors: {
      enabled: true,
      origin: '*'
    }
  }
};

