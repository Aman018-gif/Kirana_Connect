// backend/payment/PaymentRequest.js
// Data structure for payment details — matches C++ PaymentRequest struct

class PaymentRequest {
  constructor(sender, receiver, amount, currency = 'INR') {
    this.sender = sender;
    this.receiver = receiver;
    this.amount = amount;
    this.currency = currency;
  }
}

export default PaymentRequest;
