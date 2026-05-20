// backend/payment/PaymentGatewayProxy.js
// Proxy Pattern — Wraps a PaymentGateway to add retry logic
// Matches C++ PaymentGatewayProxy

class PaymentGatewayProxy {
  constructor(realGateway, maxRetries) {
    this.realGateway = realGateway;
    this.retries = maxRetries;
  }

  processPayment(request) {
    let result = null;
    let totalAttempts = 0;
    const allLogs = [];

    for (let attempt = 0; attempt < this.retries; attempt++) {
      totalAttempts++;

      if (attempt > 0) {
        console.log(`[Proxy] Retrying payment (attempt ${attempt + 1}) for ${request.sender}.`);
        allLogs.push({
          step: 'retry',
          status: 'info',
          message: `Retry attempt ${attempt + 1}`,
          timestamp: new Date(),
        });
      }

      result = this.realGateway.processPayment(request);

      // Merge logs from this attempt
      if (result.logs) {
        result.logs.forEach(log => {
          allLogs.push({ ...log, attempt: attempt + 1, timestamp: new Date() });
        });
      }

      if (result.success) break;
    }

    if (!result.success) {
      console.log(`[Proxy] Payment failed after ${this.retries} attempts for ${request.sender}.`);
      allLogs.push({
        step: 'proxy_final',
        status: 'failed',
        message: `Payment failed after ${this.retries} attempt(s)`,
        timestamp: new Date(),
      });
    }

    return {
      success: result.success,
      logs: allLogs,
      attempts: totalAttempts,
      failedStep: result.failedStep || null,
    };
  }

  validatePayment(request) { return this.realGateway.validatePayment(request); }
  initiatePayment(request) { return this.realGateway.initiatePayment(request); }
  confirmPayment(request) { return this.realGateway.confirmPayment(request); }
}

export default PaymentGatewayProxy;
