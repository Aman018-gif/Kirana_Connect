// backend/payment/PaymentController.js
// Singleton Controller — Orchestrates the full payment flow
// Matches C++ PaymentController

import { GatewayFactory } from './GatewayFactory.js';
import PaymentService from './PaymentService.js';

class PaymentController {
  constructor() {
    if (PaymentController._instance) {
      throw new Error('Use PaymentController.getInstance() instead of new');
    }
  }

  static getInstance() {
    if (!PaymentController._instance) {
      PaymentController._instance = new PaymentController();
    }
    return PaymentController._instance;
  }

  /**
   * Handle a payment request end-to-end.
   * 1. Get gateway from factory (with proxy retry wrapper)
   * 2. Set it on the payment service
   * 3. Process the payment
   *
   * @param {string} type - GatewayType ('PAYTM' or 'RAZORPAY')
   * @param {PaymentRequest} request - The payment request
   * @returns {{ success: boolean, logs: Array, attempts: number, gateway: string }}
   */
  handlePayment(type, request) {
    console.log(`\n========================================`);
    console.log(`[PaymentController] Processing via ${type}`);
    console.log(`  Sender:   ${request.sender}`);
    console.log(`  Receiver: ${request.receiver}`);
    console.log(`  Amount:   ${request.amount} ${request.currency}`);
    console.log(`========================================`);

    const gateway = GatewayFactory.getInstance().getGateway(type);
    PaymentService.getInstance().setGateway(gateway);
    const result = PaymentService.getInstance().processPayment(request);

    console.log(`[PaymentController] Result: ${result.success ? 'SUCCESS' : 'FAIL'}`);
    console.log(`========================================\n`);

    return {
      ...result,
      gateway: type,
    };
  }
}

// Initialize static instance
PaymentController._instance = null;

export default PaymentController;
