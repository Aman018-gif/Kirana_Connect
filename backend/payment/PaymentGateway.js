// backend/payment/PaymentGateway.js
// Template Method Pattern — Abstract PaymentGateway + concrete Paytm/Razorpay gateways
// Matches C++ PaymentGateway, PaytmGateway, RazorpayGateway

import { PaytmBankingSystem, RazorpayBankingSystem } from './BankingSystem.js';

// ----------------------------
// Abstract base class for Payment Gateway (Template Method Pattern)
// ----------------------------
class PaymentGateway {
  constructor() {
    this.bankingSystem = null;
  }

  // Template method defining the standard payment flow
  processPayment(request) {
    const logs = [];

    // Step 1: Validate
    const validateResult = this.validatePayment(request);
    logs.push({ step: 'validate', status: validateResult.success ? 'success' : 'failed', message: validateResult.message });
    if (!validateResult.success) {
      console.log(`[PaymentGateway] Validation failed for ${request.sender}.`);
      return { success: false, logs, failedStep: 'validate' };
    }

    // Step 2: Initiate
    const initiateResult = this.initiatePayment(request);
    logs.push({ step: 'initiate', status: initiateResult.success ? 'success' : 'failed', message: initiateResult.message });
    if (!initiateResult.success) {
      console.log(`[PaymentGateway] Initiation failed for ${request.sender}.`);
      return { success: false, logs, failedStep: 'initiate' };
    }

    // Step 3: Confirm
    const confirmResult = this.confirmPayment(request);
    logs.push({ step: 'confirm', status: confirmResult.success ? 'success' : 'failed', message: confirmResult.message });
    if (!confirmResult.success) {
      console.log(`[PaymentGateway] Confirmation failed for ${request.sender}.`);
      return { success: false, logs, failedStep: 'confirm' };
    }

    return { success: true, logs };
  }

  // Steps to be implemented by concrete gateways
  validatePayment(request) { throw new Error('Must implement validatePayment'); }
  initiatePayment(request) { throw new Error('Must implement initiatePayment'); }
  confirmPayment(request) { throw new Error('Must implement confirmPayment'); }
}

// ----------------------------
// Concrete Payment Gateway for Paytm
// ----------------------------
class PaytmGateway extends PaymentGateway {
  constructor() {
    super();
    this.bankingSystem = new PaytmBankingSystem();
  }

  validatePayment(request) {
    console.log(`[Paytm] Validating payment for ${request.sender}.`);
    if (request.amount <= 0 || request.currency !== 'INR') {
      return { success: false, message: 'Invalid amount or currency (Paytm requires INR)' };
    }
    return { success: true, message: 'Validation passed' };
  }

  initiatePayment(request) {
    console.log(`[Paytm] Initiating payment of ${request.amount} ${request.currency} for ${request.sender}.`);
    const success = this.bankingSystem.processPayment(request.amount);
    return {
      success,
      message: success ? 'Payment initiated successfully' : 'Banking system declined the payment',
    };
  }

  confirmPayment(request) {
    console.log(`[Paytm] Confirming payment for ${request.sender}.`);
    // Confirmation always succeeds in this simulation
    return { success: true, message: 'Payment confirmed' };
  }
}

// ----------------------------
// Concrete Payment Gateway for Razorpay
// ----------------------------
class RazorpayGateway extends PaymentGateway {
  constructor() {
    super();
    this.bankingSystem = new RazorpayBankingSystem();
  }

  validatePayment(request) {
    console.log(`[Razorpay] Validating payment for ${request.sender}.`);
    if (request.amount <= 0) {
      return { success: false, message: 'Invalid amount' };
    }
    return { success: true, message: 'Validation passed' };
  }

  initiatePayment(request) {
    console.log(`[Razorpay] Initiating payment of ${request.amount} ${request.currency} for ${request.sender}.`);
    const success = this.bankingSystem.processPayment(request.amount);
    return {
      success,
      message: success ? 'Payment initiated successfully' : 'Banking system declined the payment',
    };
  }

  confirmPayment(request) {
    console.log(`[Razorpay] Confirming payment for ${request.sender}.`);
    // Confirmation always succeeds in this simulation
    return { success: true, message: 'Payment confirmed' };
  }
}

export { PaymentGateway, PaytmGateway, RazorpayGateway };
