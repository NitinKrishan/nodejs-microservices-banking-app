@echo off
echo Starting Banking Microservices...
echo.

echo Starting Service Registry...
start "Service Registry" cmd /k "cd services\service-registry && npm start"
timeout /t 5 /nobreak

echo Starting Config Service...
start "Config Service" cmd /k "cd services\config-service && npm start"
timeout /t 5 /nobreak

echo Starting Customer Service...
start "Customer Service" cmd /k "cd services\customer-service && npm start"
timeout /t 5 /nobreak

echo Starting Account Service...
start "Account Service" cmd /k "cd services\account-service && npm start"
timeout /t 5 /nobreak

echo Starting API Gateway...
start "API Gateway" cmd /k "cd services\api-gateway && npm start"

echo.
echo All services are starting...
echo API Gateway will be available at: http://localhost:8080
echo.
pause

