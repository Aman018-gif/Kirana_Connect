// backend/payment/BankingSystem.js
// Strategy Pattern — Abstract BankingSystem + concrete implementations
// Matches C++ BankingSystem, PaytmBankingSystem, RazorpayBankingSystem

// ----------------------------
// Abstract base class
// ----------------------------
class BankingSystem {
  processPayment(amount) {
    throw new Error('BankingSystem.processPayment() must be implemented by subclass');
  }
}

// ----------------------------
// Paytm Banking System — 80% success rate
// ----------------------------
class PaytmBankingSystem extends BankingSystem {
  processPayment(amount) {
    const r = Math.floor(Math.random() * 100);
    const success = r < 80;
    console.log(`[BankingSystem-Paytm] Processing payment of ${amount}... ${success ? 'OK' : 'DECLINED'}`);
    return success;
  }
}

// ----------------------------
// Razorpay Banking System — 90% success rate
// ----------------------------
class RazorpayBankingSystem extends BankingSystem {
  processPayment(amount) {
    console.log(`[BankingSystem-Razorpay] Processing payment of ${amount}...`);
    const r = Math.floor(Math.random() * 100);
    const success = r < 90;
    console.log(`[BankingSystem-Razorpay] Result: ${success ? 'OK' : 'DECLINED'}`);
    return success;
  }
}

export { BankingSystem, PaytmBankingSystem, RazorpayBankingSystem };
