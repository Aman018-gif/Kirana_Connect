// backend/controllers/paymentController.js
// Handles payment retry for failed orders

import Order from '../models/Order.js';
import { PaymentController as PayCtrl, PaymentRequest, GatewayType } from '../payment/index.js';

// POST /api/payments/:orderId/retry
export const retryPayment = async (req, res) => {
  try {
    const order = await Order.findOne({ _id: req.params.orderId, shopOwner: req.user.id });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (order.paymentStatus === 'SUCCESS') return res.status(400).json({ message: 'Payment already succeeded' });
    if (order.paymentMode === 'KHATA') return res.status(400).json({ message: 'Khata orders do not use payment gateway' });

    const gatewayType = req.body.paymentGateway || order.paymentGateway || 'RAZORPAY';
    if (!GatewayType[gatewayType]) {
      return res.status(400).json({ message: 'Invalid gateway. Use PAYTM or RAZORPAY' });
    }

    // Build payment request
    const paymentReq = new PaymentRequest(
      req.user.name || req.user.email,
      `wholesaler-${order.wholesaler}`,
      order.totalAmount,
      'INR'
    );

    // Process payment through the engine
    const result = PayCtrl.getInstance().handlePayment(gatewayType, paymentReq);

    // Update order with payment result
    order.paymentStatus = result.success ? 'SUCCESS' : 'FAILED';
    order.paymentGateway = gatewayType;
    order.paymentAttempts = (order.paymentAttempts || 0) + result.attempts;
    order.paymentLogs.push(...result.logs);
    await order.save();

    res.json({
      success: result.success,
      paymentStatus: order.paymentStatus,
      paymentGateway: order.paymentGateway,
      paymentAttempts: order.paymentAttempts,
      paymentLogs: result.logs,
      order,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
