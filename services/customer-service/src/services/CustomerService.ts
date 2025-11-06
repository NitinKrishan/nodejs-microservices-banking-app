import { v4 as uuidv4 } from 'uuid';
import { Customer, CreateCustomerDTO, UpdateCustomerDTO } from '../models/Customer';
import { AppError } from '../utils/errorHandler';

class CustomerService {
  private customers: Map<string, Customer> = new Map();

  // Add customer
  createCustomer(data: CreateCustomerDTO): Customer {
    // Validate email uniqueness
    const existingCustomer = Array.from(this.customers.values()).find(
      c => c.email === data.email
    );

    if (existingCustomer) {
      throw new AppError('Customer with this email already exists', 400);
    }

    // Validate required fields
    if (!data.firstName || !data.lastName || !data.email || !data.phoneNumber) {
      throw new AppError('Missing required fields', 400);
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(data.email)) {
      throw new AppError('Invalid email format', 400);
    }

    const customer: Customer = {
      id: uuidv4(),
      ...data,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.customers.set(customer.id, customer);
    return customer;
  }

  // Get all customers
  getAllCustomers(): Customer[] {
    return Array.from(this.customers.values());
  }

  // Get single customer
  getCustomerById(id: string): Customer {
    const customer = this.customers.get(id);
    if (!customer) {
      throw new AppError('Customer not found', 404);
    }
    return customer;
  }

  // Update customer
  updateCustomer(id: string, data: UpdateCustomerDTO): Customer {
    const customer = this.customers.get(id);
    if (!customer) {
      throw new AppError('Customer not found', 404);
    }

    // Validate email uniqueness if email is being updated
    if (data.email && data.email !== customer.email) {
      const existingCustomer = Array.from(this.customers.values()).find(
        c => c.email === data.email && c.id !== id
      );

      if (existingCustomer) {
        throw new AppError('Customer with this email already exists', 400);
      }

      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(data.email)) {
        throw new AppError('Invalid email format', 400);
      }
    }

    const updatedCustomer: Customer = {
      ...customer,
      ...data,
      updatedAt: new Date()
    };

    this.customers.set(id, updatedCustomer);
    return updatedCustomer;
  }

  // Delete customer
  deleteCustomer(id: string): void {
    const customer = this.customers.get(id);
    if (!customer) {
      throw new AppError('Customer not found', 404);
    }
    this.customers.delete(id);
  }

  // Validate customer exists (for other services)
  validateCustomer(id: string): boolean {
    return this.customers.has(id);
  }
}

export default new CustomerService();

