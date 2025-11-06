#!/bin/bash

echo "Starting Banking Microservices..."
echo ""

echo "Starting Service Registry..."
cd services/service-registry
npm start &
sleep 5
cd ../..

echo "Starting Config Service..."
cd services/config-service
npm start &
sleep 5
cd ../..

echo "Starting Customer Service..."
cd services/customer-service
npm start &
sleep 5
cd ../..

echo "Starting Account Service..."
cd services/account-service
npm start &
sleep 5
cd ../..

echo "Starting API Gateway..."
cd services/api-gateway
npm start &

echo ""
echo "All services are starting..."
echo "API Gateway will be available at: http://localhost:8080"
echo ""

