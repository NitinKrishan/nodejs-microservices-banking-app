# Quick Start Guide

This guide will help you get the Banking Microservices application up and running in 5 minutes.

## 🚀 One-Command Setup

### Windows
```bash
npm run install-all && npm run build-all
```

### Linux/Mac
```bash
npm run install-all && npm run build-all
```

## 🎯 Starting the Services

### Option 1: Automated Start (Windows)
Double-click `start-all.bat` or run:
```bash
start-all.bat
```

### Option 2: Automated Start (Linux/Mac)
```bash
chmod +x start-all.sh
./start-all.sh
```

### Option 3: Manual Start (Recommended for first-time)

Open **5 separate terminal windows** and run:

**Terminal 1:**
```bash
npm run start:registry
```
Wait 5 seconds...

**Terminal 2:**
```bash
npm run start:config
```
Wait 5 seconds...

**Terminal 3:**
```bash
npm run start:customer
```
Wait 5 seconds...

**Terminal 4:**
```bash
npm run start:account
```
Wait 5 seconds...

**Terminal 5:**
```bash
npm run start:gateway
```

## ✅ Verify Services are Running

Open your browser or use curl:

```bash
# Check all services
curl http://localhost:8761/health  # Service Registry
curl http://localhost:8888/health  # Config Service
curl http://localhost:3001/health  # Customer Service
curl http://localhost:3002/health  # Account Service
curl http://localhost:8080/health  # API Gateway
```

All should return: `{"status":"UP","service":"service-name"}`

## 🧪 Test the Application

### 1. Create a Customer
```bash
curl -X POST http://localhost:8080/api/customers \
  -H "Content-Type: application/json" \
  -d "{\"firstName\":\"John\",\"lastName\":\"Doe\",\"email\":\"john@example.com\",\"phoneNumber\":\"+1234567890\",\"address\":\"123 Main St\",\"dateOfBirth\":\"1990-01-15\"}"
```

**Copy the `id` from response** - you'll need it!

### 2. Create an Account
Replace `{customer-id}` with the ID from step 1:

```bash
curl -X POST http://localhost:8080/api/accounts \
  -H "Content-Type: application/json" \
  -d "{\"customerId\":\"{customer-id}\",\"accountType\":\"SAVINGS\",\"initialDeposit\":5000}"
```

**Copy the `id` from response** - this is your account ID!

### 3. Deposit Money
Replace `{customer-id}` and `{account-id}`:

```bash
curl -X POST http://localhost:8080/api/accounts/deposit \
  -H "Content-Type: application/json" \
  -d "{\"customerId\":\"{customer-id}\",\"accountId\":\"{account-id}\",\"amount\":1000}"
```

### 4. Check Account Balance
Replace `{account-id}`:

```bash
curl http://localhost:8080/api/accounts/{account-id}
```

You should see the balance is now 6000!

## 📋 Quick Reference

| Service | Port | URL |
|---------|------|-----|
| API Gateway | 8080 | http://localhost:8080 |
| Service Registry | 8761 | http://localhost:8761 |
| Config Service | 8888 | http://localhost:8888 |
| Customer Service | 3001 | http://localhost:3001 |
| Account Service | 3002 | http://localhost:3002 |

## 🎯 Main Endpoints (via API Gateway)

**Customer Management:**
- `POST /api/customers` - Create customer
- `GET /api/customers` - Get all customers
- `GET /api/customers/:id` - Get customer by ID
- `PUT /api/customers/:id` - Update customer
- `DELETE /api/customers/:id` - Delete customer (and account)

**Account Management:**
- `POST /api/accounts` - Create account
- `POST /api/accounts/deposit` - Deposit money
- `POST /api/accounts/withdraw` - Withdraw money
- `GET /api/accounts/:id` - Get account details
- `DELETE /api/accounts/:id` - Delete account

## 🐛 Troubleshooting

### "Port already in use"
Kill the process using the port:

**Windows:**
```bash
netstat -ano | findstr :8080
taskkill /PID <PID> /F
```

**Linux/Mac:**
```bash
lsof -ti:8080 | xargs kill -9
```

### "Service not found"
Make sure services start in order:
1. Service Registry (8761)
2. Config Service (8888)
3. Customer Service (3001)
4. Account Service (3002)
5. API Gateway (8080)

### "Cannot fetch configuration"
Ensure Config Service is running before other services.

### "Customer not found" when creating account
Make sure the customer ID is correct and the Customer Service is running.

## 📚 Next Steps

1. Read the full [README.md](README.md) for detailed documentation
2. Check [SAMPLE_REQUESTS.md](SAMPLE_REQUESTS.md) for more API examples
3. Explore the code in the `services/` directory

## 🎉 You're Ready!

Your microservices banking application is now running. All requests should go through the API Gateway at:

**http://localhost:8080**

# Sample API Requests

This document contains sample requests to test the banking microservices application.

## Prerequisites

Make sure all services are running:
- Service Registry: http://localhost:8761
- Config Service: http://localhost:8888
- Customer Service: http://localhost:3001
- Account Service: http://localhost:3002
- API Gateway: http://localhost:8080

All requests should be made through the API Gateway at `http://localhost:8080`

## Complete Test Workflow

### 1. Create First Customer

```bash
curl -X POST http://localhost:8080/api/customers \
  -H "Content-Type: application/json" \
  -d "{\"firstName\":\"John\",\"lastName\":\"Doe\",\"email\":\"john.doe@example.com\",\"phoneNumber\":\"+1234567890\",\"address\":\"123 Main Street, New York, NY\",\"dateOfBirth\":\"1990-05-15\"}"
```

**Expected Response:**
```json
{
  "status": "success",
  "data": {
    "id": "abc-123-def",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john.doe@example.com",
    ...
  }
}
```

**Save the customer ID** from the response for next steps.

### 2. Create Second Customer

```bash
curl -X POST http://localhost:8080/api/customers \
  -H "Content-Type: application/json" \
  -d "{\"firstName\":\"Jane\",\"lastName\":\"Smith\",\"email\":\"jane.smith@example.com\",\"phoneNumber\":\"+9876543210\",\"address\":\"456 Oak Avenue, Los Angeles, CA\",\"dateOfBirth\":\"1995-08-22\"}"
```

### 3. Get All Customers

```bash
curl http://localhost:8080/api/customers
```

**Expected Response:**
```json
{
  "status": "success",
  "count": 2,
  "data": [...]
}
```

### 4. Get Single Customer Details

Replace `{customer-id}` with actual ID:

```bash
curl http://localhost:8080/api/customers/{customer-id}
```

### 5. Create Account for Customer

Replace `{customer-id}` with John Doe's customer ID:

```bash
curl -X POST http://localhost:8080/api/accounts \
  -H "Content-Type: application/json" \
  -d "{\"customerId\":\"{customer-id}\",\"accountType\":\"SAVINGS\",\"initialDeposit\":5000}"
```

**Expected Response:**
```json
{
  "status": "success",
  "data": {
    "id": "xyz-789-uvw",
    "customerId": "{customer-id}",
    "accountNumber": "ACC12345678901234",
    "balance": 5000,
    "accountType": "SAVINGS",
    ...
  }
}
```

**Save the account ID** from the response.

### 6. Deposit Money

Replace `{customer-id}` and `{account-id}` with actual IDs:

```bash
curl -X POST http://localhost:8080/api/accounts/deposit \
  -H "Content-Type: application/json" \
  -d "{\"customerId\":\"{customer-id}\",\"accountId\":\"{account-id}\",\"amount\":2000,\"description\":\"Monthly salary\"}"
```

**Expected Response:**
```json
{
  "status": "success",
  "data": {
    "account": {
      "balance": 7000,
      ...
    },
    "transaction": {
      "type": "DEPOSIT",
      "amount": 2000,
      ...
    }
  }
}
```

### 7. Withdraw Money

```bash
curl -X POST http://localhost:8080/api/accounts/withdraw \
  -H "Content-Type: application/json" \
  -d "{\"customerId\":\"{customer-id}\",\"accountId\":\"{account-id}\",\"amount\":1500,\"description\":\"Rent payment\"}"
```

**Expected Response:**
```json
{
  "status": "success",
  "data": {
    "account": {
      "balance": 5500,
      ...
    },
    "transaction": {
      "type": "WITHDRAWAL",
      "amount": 1500,
      ...
    }
  }
}
```

### 8. Get Account Details (with Customer Info)

```bash
curl http://localhost:8080/api/accounts/{account-id}
```

**Expected Response:**
```json
{
  "status": "success",
  "data": {
    "account": {...},
    "customer": {...},
    "transactions": [...]
  }
}
```

### 9. Get Account by Customer ID

```bash
curl http://localhost:8080/api/accounts/customer/{customer-id}
```

### 10. Update Customer Details

```bash
curl -X PUT http://localhost:8080/api/customers/{customer-id} \
  -H "Content-Type: application/json" \
  -d "{\"phoneNumber\":\"+1111111111\",\"address\":\"789 New Address, Boston, MA\"}"
```

### 11. Delete Customer (and Associated Account)

```bash
curl -X DELETE http://localhost:8080/api/customers/{customer-id}
```

This will automatically delete the associated account as well.

## Error Testing Scenarios

### 1. Try to Withdraw More Than Balance

```bash
curl -X POST http://localhost:8080/api/accounts/withdraw \
  -H "Content-Type: application/json" \
  -d "{\"customerId\":\"{customer-id}\",\"accountId\":\"{account-id}\",\"amount\":999999,\"description\":\"Test\"}"
```

**Expected Response (400 Bad Request):**
```json
{
  "status": "error",
  "message": "Insufficient balance"
}
```

### 2. Try to Create Account with Invalid Customer

```bash
curl -X POST http://localhost:8080/api/accounts \
  -H "Content-Type: application/json" \
  -d "{\"customerId\":\"invalid-id\",\"accountType\":\"SAVINGS\",\"initialDeposit\":1000}"
```

**Expected Response (404 Not Found):**
```json
{
  "status": "error",
  "message": "Customer not found or invalid"
}
```

### 3. Try to Deposit Money with Wrong Customer ID

```bash
curl -X POST http://localhost:8080/api/accounts/deposit \
  -H "Content-Type: application/json" \
  -d "{\"customerId\":\"wrong-customer-id\",\"accountId\":\"{account-id}\",\"amount\":500}"
```

**Expected Response (403 Forbidden):**
```json
{
  "status": "error",
  "message": "Account does not belong to this customer"
}
```

### 4. Try to Create Customer with Duplicate Email

First create a customer, then try to create another with the same email:

```bash
curl -X POST http://localhost:8080/api/customers \
  -H "Content-Type: application/json" \
  -d "{\"firstName\":\"Test\",\"lastName\":\"User\",\"email\":\"john.doe@example.com\",\"phoneNumber\":\"+1234567890\",\"address\":\"Test Address\",\"dateOfBirth\":\"2000-01-01\"}"
```

**Expected Response (400 Bad Request):**
```json
{
  "status": "error",
  "message": "Customer with this email already exists"
}
```

### 5. Try to Exceed Transaction Limit

```bash
curl -X POST http://localhost:8080/api/accounts/deposit \
  -H "Content-Type: application/json" \
  -d "{\"customerId\":\"{customer-id}\",\"accountId\":\"{account-id}\",\"amount\":150000}"
```

**Expected Response (400 Bad Request):**
```json
{
  "status": "error",
  "message": "Transaction amount exceeds maximum limit"
}
```

## Service Registry and Config Service

### Check Registered Services

```bash
curl http://localhost:8761/registry/services
```

**Expected Response:**
```json
{
  "services": {
    "customer-service": [...],
    "account-service": [...],
    ...
  }
}
```

### Get Customer Service Configuration

```bash
curl http://localhost:8888/config/customer-service
```

### Get Account Service Configuration

```bash
curl http://localhost:8888/config/account-service
```

### Get API Gateway Configuration

```bash
curl http://localhost:8888/config/api-gateway
```

## Health Checks

### Check All Services Health

```bash
curl http://localhost:8761/health
curl http://localhost:8888/health
curl http://localhost:3001/health
curl http://localhost:3002/health
curl http://localhost:8080/health
```

**Expected Response for each:**
```json
{
  "status": "UP",
  "service": "service-name"
}
```

## Using Postman

If you prefer using Postman, here are the request details:

### 1. Create Customer
- Method: POST
- URL: `http://localhost:8080/api/customers`
- Headers: `Content-Type: application/json`
- Body (raw JSON):
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john.doe@example.com",
  "phoneNumber": "+1234567890",
  "address": "123 Main Street",
  "dateOfBirth": "1990-05-15"
}
```

### 2. Deposit Money
- Method: POST
- URL: `http://localhost:8080/api/accounts/deposit`
- Headers: `Content-Type: application/json`
- Body (raw JSON):
```json
{
  "customerId": "your-customer-id",
  "accountId": "your-account-id",
  "amount": 2000,
  "description": "Monthly salary"
}
```

### 3. Get Account Details
- Method: GET
- URL: `http://localhost:8080/api/accounts/{account-id}`
- No body required

## Tips for Testing

1. **Always save IDs**: When creating customers and accounts, save the returned IDs for subsequent requests.

2. **Check service health first**: Before testing APIs, verify all services are healthy.

3. **Test in order**: Follow the workflow in sequence for the first test run.

4. **Error scenarios**: After successful tests, try the error scenarios to verify error handling.

5. **Monitor logs**: Keep an eye on service logs to see inter-service communication.

6. **Service registry**: Check the service registry to verify all services are registered.

7. **Cascade delete**: Create a customer with an account, then delete the customer to verify cascade deletion.

## PowerShell Examples (Windows)

If using PowerShell instead of bash:

### Create Customer
```powershell
Invoke-RestMethod -Uri "http://localhost:8080/api/customers" -Method Post -Headers @{"Content-Type"="application/json"} -Body '{"firstName":"John","lastName":"Doe","email":"john.doe@example.com","phoneNumber":"+1234567890","address":"123 Main St","dateOfBirth":"1990-05-15"}'
```

### Get All Customers
```powershell
Invoke-RestMethod -Uri "http://localhost:8080/api/customers" -Method Get
```

### Deposit Money
```powershell
Invoke-RestMethod -Uri "http://localhost:8080/api/accounts/deposit" -Method Post -Headers @{"Content-Type"="application/json"} -Body '{"customerId":"your-id","accountId":"your-id","amount":2000,"description":"Deposit"}'
```



