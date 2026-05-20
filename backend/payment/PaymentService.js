// backend/payment/PaymentService.js
// Singleton — Unified API service for payment processing
// Matches C++ PaymentService

class PaymentService {
  constructor() {
    if (PaymentService._instance) {
      throw new Error('Use PaymentService.getInstance() instead of new');
    }
    this.gateway = null;
  }

  static getInstance() {
    if (!PaymentService._instance) {
      PaymentService._instance = new PaymentService();
    }
    return PaymentService._instance;
  }

  setGateway(gateway) {
    this.gateway = gateway;
  }

  processPayment(request) {
    if (!this.gateway) {
      console.log('[PaymentService] No payment gateway selected.');
      return {
        success: false,
        logs: [{ step: 'service', status: 'failed', message: 'No payment gateway selected', timestamp: new Date() }],
        attempts: 0,
      };
    }
    return this.gateway.processPayment(request);
  }
}

// Initialize static instance
PaymentService._instance = null;

export default PaymentService;
