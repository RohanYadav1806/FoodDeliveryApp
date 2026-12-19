const express = require("express");
const authMiddleware = require("../middlewares/authMiddleware");
const adminMiddleware = require("../middlewares/adminMiddleware");
const {
  placeOrderController,
  getUserOrdersController,
  getAllOrdersController,
  updateOrderStatusController,
  markCashPaymentReceivedController,
  cancelOrderController,
  createReturnRequestController,
  reviewReturnRequestController,
  resolveReturnRequestController,
  confirmCancellationRefundController,
} = require("../controllers/orderController");

const router = express.Router();

router.post("/place", authMiddleware, placeOrderController);
router.get("/history", authMiddleware, getUserOrdersController);
router.get("/all", authMiddleware, adminMiddleware, getAllOrdersController);

// Customer actions are always scoped to the authenticated buyer.
router.post("/:id/cancel", authMiddleware, cancelOrderController);
router.post("/:id/return", authMiddleware, createReturnRequestController);

// Admin actions record the decision and completion separately.
router.put("/status/:id", authMiddleware, adminMiddleware, updateOrderStatusController);
router.put("/payment/:id", authMiddleware, adminMiddleware, markCashPaymentReceivedController);
router.put("/return/:id/review", authMiddleware, adminMiddleware, reviewReturnRequestController);
router.put("/return/:id/resolve", authMiddleware, adminMiddleware, resolveReturnRequestController);
router.put("/cancellation/:id/refund", authMiddleware, adminMiddleware, confirmCancellationRefundController);

module.exports = router;
