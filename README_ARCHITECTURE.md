# Architecture Documentation

## System Architecture

This document provides a detailed overview of the Banking Microservices architecture.

## High-Level Architecture

```
┌─────────────────┐
│     Client      │
└────────┬────────┘
         │
         ▼
┌─────────────────────────────────┐
│       API Gateway               │
│       (Port 8080)               │
│  - Request Routing              │
│  - Service Discovery            │
│  - Request Logging              │
└─────────┬───────────────────────┘
          │
          ├──────────────────┬──────────────────┐
          ▼                  ▼                  ▼
┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐
│ Customer Service │  │ Account Service  │  │ Service Registry │
│   (Port 3001)    │  │   (Port 3002)    │  │   (Port 8761)    │
│                  │  │                  │  │                  │
│ - CRUD Customers │  │ - Manage Account │  │ - Registration   │
│ - Validation     │◄─┤ - Deposit Money  │  │ - Heartbeat      │
└──────────────────┘  │ - Withdraw Money │  │ - Discovery      │
                      └──────────────────┘  └──────────────────┘
                               
          ┌──────────────────┐
          │  Config Service  │
          │   (Port 8888)    │
          │                  │
          │ - Centralized    │
          │   Configuration  │
          └──────────────────┘
```

## Component Details

### 1. API Gateway (Port 8080)

**Purpose:** Single entry point for all client requests

**Responsibilities:**
- Route requests to appropriate microservices
- Service discovery via Service Registry
- Request/Response logging
- Error handling and standardization
- Cascade operations (e.g., customer deletion triggers account deletion)

**Technology:**
- Express.js server
- Axios for HTTP requests
- Custom service discovery client

**Key Files:**
- `src/index.ts` - Main server
- `src/routes/gatewayRoutes.ts` - Route definitions
- `src/services/ServiceDiscovery.ts` - Service discovery logic

### 2. Service Registry (Port 8761)

**Purpose:** Service discovery and health monitoring (Eureka-like)

**Responsibilities:**
- Register services on startup
- Maintain service instance information
- Heartbeat monitoring
- Provide service locations to API Gateway
- Deregister dead services

**Features:**
- Service registration endpoint
- Heartbeat mechanism (30-second intervals)
- Automatic stale instance cleanup (60-second timeout)
- REST API for service lookup

**Endpoints:**
- `POST /registry/register` - Register service
- `PUT /registry/heartbeat` - Send heartbeat
- `GET /registry/services/:name` - Get service instances
- `GET /registry/services` - Get all services
- `DELETE /registry/deregister` - Deregister service

**Data Model:**
```typescript
interface ServiceInstance {
  name: string;
  host: string;
  port: number;
  healthCheckUrl: string;
  registeredAt: Date;
  lastHeartbeat: Date;
}
```

### 3. Config Service (Port 8888)

**Purpose:** Centralized configuration management

**Responsibilities:**
- Store configurations for all services
- Provide configuration on service startup
- Environment-specific settings

**Configuration Structure:**
```typescript
{
  "customer-service": {
    port: 3001,
    serviceRegistryUrl: "...",
    database: {...},
    logging: {...},
    retry: {...}
  },
  "account-service": {...},
  "api-gateway": {...}
}
```

**Endpoints:**
- `GET /config/:serviceName` - Get service config
- `GET /config` - Get all configurations

### 4. Customer Service (Port 3001)

**Purpose:** Customer management microservice

**Responsibilities:**
- Create, Read, Update, Delete customers
- Validate customer data
- Ensure email uniqueness
- Register with Service Registry

**Data Model:**
```typescript
interface Customer {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  address: string;
  dateOfBirth: string;
  createdAt: Date;
  updatedAt: Date;
}
```

**Business Rules:**
- Email must be unique
- Email format validation
- All required fields must be provided

**Endpoints:**
- `POST /customers` - Create customer
- `GET /customers` - Get all customers
- `GET /customers/:id` - Get customer by ID
- `PUT /customers/:id` - Update customer
- `DELETE /customers/:id` - Delete customer
- `GET /customers/validate/:id` - Validate customer (internal)

**Storage:** In-memory Map

### 5. Account Service (Port 3002)

**Purpose:** Account and transaction management

**Responsibilities:**
- Create accounts for customers
- Handle deposits and withdrawals
- Validate customer existence before operations
- Maintain transaction history
- Register with Service Registry

**Data Models:**
```typescript
interface Account {
  id: string;
  customerId: string;
  accountNumber: string;
  balance: number;
  accountType: 'SAVINGS' | 'CURRENT';
  createdAt: Date;
  updatedAt: Date;
}

interface Transaction {
  id: string;
  accountId: string;
  type: 'DEPOSIT' | 'WITHDRAWAL';
  amount: number;
  balanceAfter: number;
  timestamp: Date;
  description: string;
}
```

**Business Rules:**
- One account per customer
- Validate customer before operations
- Minimum balance: 0 (no overdraft)
- Maximum transaction: 100,000
- Account belongs to specified customer

**Endpoints:**
- `POST /accounts` - Create account
- `POST /accounts/deposit` - Deposit money
- `POST /accounts/withdraw` - Withdraw money
- `GET /accounts/:id` - Get account details
- `GET /accounts/customer/:customerId` - Get by customer
- `DELETE /accounts/:id` - Delete account
- `DELETE /accounts/customer/:customerId` - Delete by customer (internal)

**Storage:** In-memory Map

**Inter-Service Communication:**
- Calls Customer Service to validate customers
- Uses Service Registry for service discovery

## Communication Patterns

### 1. Service Registration Flow

```
Service Startup
    │
    ├─► Fetch Config from Config Service
    │
    ├─► Start HTTP Server
    │
    ├─► Register with Service Registry
    │       POST /registry/register
    │
    └─► Start Heartbeat Timer (30s interval)
            PUT /registry/heartbeat
```

### 2. Request Flow (via API Gateway)

```
Client Request
    │
    ▼
API Gateway
    │
    ├─► Discover Service URL (Service Registry)
    │       GET /registry/services/:name
    │
    ├─► Route Request to Service
    │       HTTP Proxy
    │
    ▼
Microservice
    │
    ├─► Process Request
    │
    ├─► (Optional) Call Other Services
    │
    ▼
Return Response
    │
    ▼
API Gateway
    │
    ▼
Client
```

### 3. Inter-Service Communication

```
Account Service
    │
    ├─► Discover Customer Service URL
    │       via Service Registry
    │
    ├─► Validate Customer
    │       GET customer-service/customers/validate/:id
    │
    └─► Process Account Operation
```

### 4. Cascade Delete Flow

```
Client → DELETE /api/customers/:id
    │
    ▼
API Gateway
    │
    ├─► Discover Account Service
    │
    ├─► Delete Customer's Account
    │       DELETE account-service/accounts/customer/:customerId
    │
    ├─► Discover Customer Service
    │
    └─► Delete Customer
            DELETE customer-service/customers/:id
```

## Design Patterns

### 1. Service Registry Pattern
- Services register themselves on startup
- Clients discover services dynamically
- Health monitoring via heartbeat

### 2. API Gateway Pattern
- Single entry point
- Request routing
- Service aggregation (cascade operations)

### 3. Externalized Configuration
- Centralized configuration
- Environment-specific settings
- Runtime configuration updates

### 4. Circuit Breaker (Basic)
- Fallback to cached service URLs
- Continue without registry if unavailable

## Data Flow Diagrams

### Create Account Flow

```
Client
  │
  └─► POST /api/accounts
        │
        ▼
      API Gateway
        │
        ├─► Discover account-service
        │
        └─► Forward Request
              │
              ▼
            Account Service
              │
              ├─► Discover customer-service
              │
              ├─► Validate Customer
              │     GET /customers/validate/:id
              │
              ├─► Create Account
              │
              └─► Return Response
```

### Deposit Money Flow

```
Client
  │
  └─► POST /api/accounts/deposit
        │
        ▼
      API Gateway
        │
        └─► Account Service
              │
              ├─► Validate Customer
              │     (via Customer Service)
              │
              ├─► Verify Account Ownership
              │
              ├─► Update Balance
              │
              ├─► Record Transaction
              │
              └─► Return Updated Account + Transaction
```

## Error Handling Strategy

### 1. Application Errors (4xx)
```typescript
class AppError extends Error {
  statusCode: number;
  isOperational: boolean;
}
```

Examples:
- 400 Bad Request - Validation errors
- 403 Forbidden - Authorization errors
- 404 Not Found - Resource not found

### 2. System Errors (5xx)
- 500 Internal Server Error - Unexpected errors
- 503 Service Unavailable - Service down

### 3. Error Response Format
```json
{
  "status": "error",
  "message": "Descriptive error message"
}
```

### 4. Error Propagation
- Errors propagate from services through API Gateway
- Gateway maintains error status codes
- Consistent error format across all services

## Security Considerations

### Current State (MVP)
- No authentication/authorization
- No API rate limiting
- No encryption
- No input sanitization beyond validation

### Production Recommendations
- Implement JWT authentication
- Add API rate limiting
- Use HTTPS/TLS
- Implement input sanitization
- Add request signing
- Enable CORS properly
- Add API keys for inter-service communication

## Scalability Considerations

### Horizontal Scaling
- Multiple instances of each service
- Load balancing via Service Registry
- Round-robin instance selection

### Limitations (Current)
- In-memory storage (data loss on restart)
- No distributed transactions
- No event-driven architecture
- No message queuing

### Production Recommendations
- Add database (PostgreSQL/MongoDB)
- Implement distributed caching (Redis)
- Add message queue (RabbitMQ/Kafka)
- Implement saga pattern for distributed transactions
- Add distributed tracing (Jaeger/Zipkin)
- Containerize with Docker
- Orchestrate with Kubernetes

## Monitoring and Observability

### Current Implementation
- Console logging
- Request/Response logging in API Gateway
- Health check endpoints

### Production Recommendations
- Centralized logging (ELK Stack)
- Distributed tracing (Jaeger)
- Metrics collection (Prometheus)
- Dashboard (Grafana)
- Alerting system

## Testing Strategy

### Unit Testing
- Test individual service methods
- Mock external dependencies

### Integration Testing
- Test inter-service communication
- Test API Gateway routing

### End-to-End Testing
- Test complete user workflows
- Test error scenarios

### Load Testing
- Test service scalability
- Identify bottlenecks

## Deployment Architecture

### Development
```
All services on localhost with different ports
```

### Production Recommendation
```
┌─────────────────────────────────────┐
│         Load Balancer               │
└──────────────┬──────────────────────┘
               │
    ┌──────────┴──────────┐
    ▼                     ▼
┌─────────┐         ┌─────────┐
│ Gateway │         │ Gateway │
│  Pod 1  │         │  Pod 2  │
└────┬────┘         └────┬────┘
     │                   │
     └──────────┬────────┘
                ▼
    ┌───────────────────────┐
    │   Service Mesh        │
    │   (Istio/Linkerd)     │
    └───────────────────────┘
                │
    ┌───────────┴───────────┐
    ▼                       ▼
┌─────────┐           ┌─────────┐
│Customer │           │ Account │
│ Service │           │ Service │
│ Pods    │           │  Pods   │
└─────────┘           └─────────┘
```

## Technology Stack

| Component | Technology |
|-----------|------------|
| Runtime | Node.js |
| Framework | Express.js |
| Language | TypeScript |
| HTTP Client | Axios |
| ID Generation | UUID |
| Storage | In-Memory Map |

## Configuration Management

Each service has:
1. **Default Configuration** - Hardcoded fallback
2. **External Configuration** - From Config Service
3. **Environment Variables** - (Future enhancement)

Priority: Environment Variables > Config Service > Defaults

## Assumptions and Constraints

### Assumptions
1. Services run on localhost
2. Single instance per service
3. No persistent storage required
4. Low traffic volume
5. Services start in specific order

### Constraints
1. In-memory storage (data volatile)
2. No authentication
3. No distributed transactions
4. No message queuing
5. Synchronous communication only

## Future Enhancements

1. **Database Integration**
   - PostgreSQL for relational data
   - MongoDB for document storage

2. **Event-Driven Architecture**
   - Kafka/RabbitMQ for async communication
   - Event sourcing for audit trail

3. **Authentication & Authorization**
   - JWT tokens
   - OAuth 2.0
   - Role-based access control

4. **Containerization**
   - Docker containers
   - Kubernetes orchestration
   - Helm charts

5. **Enhanced Observability**
   - Distributed tracing
   - Centralized logging
   - Metrics and dashboards

6. **Resilience Patterns**
   - Circuit breaker
   - Retry with exponential backoff
   - Bulkhead pattern
   - Timeout handling

7. **API Documentation**
   - OpenAPI/Swagger
   - Interactive API explorer

## Conclusion

This architecture provides a solid foundation for a microservices-based banking application. While it's an MVP with in-memory storage and basic features, the design allows for easy expansion and enhancement in the future.

