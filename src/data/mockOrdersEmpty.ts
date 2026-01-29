import { Order } from '../types/core';

// ============================================
// ORDERS - Managed dynamically by OrderContext
// ============================================
// Orders are created by users through the UI and stored in localStorage
// No mock orders needed - this keeps the system clean and realistic
export const mockOrders: Order[] = [];
