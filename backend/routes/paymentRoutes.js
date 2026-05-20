import { Router } from 'express';
import authMiddleware from '../middlewares/authMiddleware.js';
import allowRoles from '../middlewares/roleMiddleware.js';
import { retryPayment } from '../controllers/paymentController.js';

const router = Router();
router.use(authMiddleware);

// POST /api/payments/:orderId/retry — SHOP_OWNER retries a failed payment
router.post('/:orderId/retry', allowRoles('SHOP_OWNER'), retryPayment);

export default router;
