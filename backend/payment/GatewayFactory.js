// backend/payment/GatewayFactory.js
// Singleton Factory Pattern — Creates proxy-wrapped gateways
// Matches C++ GatewayFactory (Singleton + Factory)

import { PaytmGateway, RazorpayGateway } from './PaymentGateway.js';
import PaymentGatewayProxy from './PaymentGatewayProxy.js';

// Gateway types enum (matches C++ GatewayType enum)
const GatewayType = Object.freeze({
  PAYTM: 'PAYTM',
  RAZORPAY: 'RAZORPAY',
});

class GatewayFactory {
  // Private constructor pattern via module-scoped singleton
  constructor() {
    if (GatewayFactory._instance) {
      throw new Error('Use GatewayFactory.getInstance() instead of new');
    }
  }

  static getInstance() {
    if (!GatewayFactory._instance) {
      GatewayFactory._instance = new GatewayFactory();
    }
    return GatewayFactory._instance;
  }

  getGateway(type) {
    if (type === GatewayType.PAYTM) {
      const gateway = new PaytmGateway();
      return new PaymentGatewayProxy(gateway, 3); // Paytm: 3 retries
    } else {
      const gateway = new RazorpayGateway();
      return new PaymentGatewayProxy(gateway, 1); // Razorpay: 1 attempt
    }
  }
}

// Initialize static instance
GatewayFactory._instance = null;

export { GatewayFactory, GatewayType };
