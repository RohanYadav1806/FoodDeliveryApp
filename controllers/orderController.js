const orderModel = require("../models/oderModel");
const userModel = require("../models/usermodel");

const RETURN_WINDOW_HOURS = 24;
const RETURN_TYPES = [
  "refund",
  "replacement",
  "missing_items",
  "wrong_item",
  "quality_issue",
  "other",
];

function sendOrderError(res, status, message) {
  return res.status(status).send({ success: false, message });
}

const placeOrderController = async (req, res) => {
  try {
    const {
      cart,
      deliveryAddress,
      paymentMethod = "cash_on_delivery",
      platform = "flavourfusion",
    } = req.body;
    const userId = req.body.id;

    if (!Array.isArray(cart) || cart.length === 0) {
      return sendOrderError(res, 400, "Cart is empty");
    }

    const requestedPlatform = String(platform).trim().toLowerCase();
    if (requestedPlatform !== "flavourfusion") {
      return sendOrderError(
        res,
        409,
        "Third-party ordering is not configured. Please place this order directly through Flavour Fusion."
      );
    }

    if (paymentMethod !== "cash_on_delivery") {
      return sendOrderError(
        res,
        409,
        "Online payments are not available yet. Choose Cash on Delivery."
      );
    }

    let subtotal = 0;
    const items = [];

    for (const item of cart) {
      const title = String(item?.title || "").trim();
      const price = Number(item?.price);
      const qty = Number(item?.qty ?? 1);

      if (!title || !Number.isFinite(price) || price < 0 || !Number.isInteger(qty) || qty < 1) {
        return sendOrderError(res, 400, "Cart contains an invalid item");
      }

      subtotal += price * qty;
      items.push({ title, price, qty });
    }

    const deliveryFee = 49;
    const totalAmount = subtotal + deliveryFee;

    let address = deliveryAddress;
    if (!address) {
      const user = await userModel.findById(userId);
      address = user?.address || "Not specified";
    }

    const newOrder = new orderModel({
      items,
      totalAmount,
      deliveryFee,
      buyer: userId,
      deliveryAddress: address,
      platform: "flavourfusion",
      status: "preparing",
      payment: {
        method: "cash_on_delivery",
        status: "pending",
      },
    });

    await newOrder.save();

    return res.status(201).send({
      success: true,
      message: "Order placed. Payment is pending until cash receipt is confirmed.",
      order: newOrder,
    });
  } catch (error) {
    console.error("Place order error:", error);
    return res.status(500).send({
      success: false,
      message: "Unable to place order",
      error: error.message,
    });
  }
};

const getUserOrdersController = async (req, res) => {
  try {
    const userId = req.body.id;
    const orders = await orderModel
      .find({ buyer: userId })
      .sort({ createdAt: -1 })
      .populate("buyer", "userName email phone");

    return res.status(200).send({
      success: true,
      totalOrders: orders.length,
      orders,
    });
  } catch (error) {
    console.error("Get orders error:", error);
    return res.status(500).send({
      success: false,
      message: "Unable to retrieve order history",
      error: error.message,
    });
  }
};

const getAllOrdersController = async (req, res) => {
  try {
    const orders = await orderModel
      .find({})
      .sort({ createdAt: -1 })
      .populate("buyer", "userName email phone");

    return res.status(200).send({
      success: true,
      totalOrders: orders.length,
      orders,
    });
  } catch (error) {
    console.error("Get all orders error:", error);
    return res.status(500).send({
      success: false,
      message: "Unable to retrieve orders",
      error: error.message,
    });
  }
};

const updateOrderStatusController = async (req, res) => {
  try {
    const { status } = req.body;
    const allowedStatuses = ["preparing", "prepared", "on the way", "delivered", "cancelled"];

    if (!allowedStatuses.includes(status)) {
      return sendOrderError(res, 400, "Invalid order status");
    }

    const order = await orderModel.findById(req.params.id);
    if (!order) return sendOrderError(res, 404, "Order not found");

    if (order.status === "cancelled" || order.status === "delivered") {
      return sendOrderError(res, 409, "This order is already closed and cannot be changed");
    }
    if (order.status === status) {
      return sendOrderError(res, 409, "The order already has this status");
    }

    if (status === "cancelled") {
      const now = new Date();
      order.status = "cancelled";
      order.cancellation = {
        reason: "Cancelled by administrator",
        cancelledAt: now,
        cancelledBy: req.body.id,
        refundStatus: order.payment?.status === "paid" ? "pending" : "not_applicable",
      };
    } else {
      order.status = status;
      if (status === "delivered") order.deliveredAt = new Date();
    }

    await order.save();

    return res.status(200).send({
      success: true,
      message: "Order status updated",
      order,
    });
  } catch (error) {
    console.error("Update order status error:", error);
    return res.status(500).send({
      success: false,
      message: "Unable to update order status",
      error: error.message,
    });
  }
};

const cancelOrderController = async (req, res) => {
  try {
    const order = await orderModel.findOne({
      _id: req.params.id,
      buyer: req.body.id,
    });

    if (!order) return sendOrderError(res, 404, "Order not found");
    if (order.status !== "preparing") {
      return sendOrderError(
        res,
        409,
        "This order can only be cancelled while it is still preparing. Please contact support if it has moved further."
      );
    }
    if (order.cancellation?.cancelledAt) {
      return sendOrderError(res, 409, "This order has already been cancelled");
    }

    const reason = String(req.body.reason || "").trim();
    const details = String(req.body.details || "").trim();
    if (!reason || reason.length > 160 || details.length > 1000) {
      return sendOrderError(res, 400, "Please provide a valid cancellation reason");
    }

    const now = new Date();
    order.status = "cancelled";
    order.cancellation = {
      reason,
      details,
      cancelledAt: now,
      cancelledBy: req.body.id,
      refundStatus: order.payment?.status === "paid" ? "pending" : "not_applicable",
    };
    await order.save();

    return res.status(200).send({
      success: true,
      message: order.cancellation.refundStatus === "pending"
        ? "Order cancelled. An administrator must confirm the cash refund after it has been returned."
        : "Your order has been cancelled.",
      order,
    });
  } catch (error) {
    console.error("Cancel order error:", error);
    return res.status(500).send({
      success: false,
      message: "Unable to cancel this order",
      error: error.message,
    });
  }
};

const createReturnRequestController = async (req, res) => {
  try {
    const order = await orderModel.findOne({
      _id: req.params.id,
      buyer: req.body.id,
    });

    if (!order) return sendOrderError(res, 404, "Order not found");
    if (order.status !== "delivered") {
      return sendOrderError(res, 409, "A return or refund request can only be submitted after delivery");
    }
    if (!order.deliveredAt) {
      return sendOrderError(
        res,
        409,
        "The delivery time was not recorded for this older order. Please contact Flavour Fusion support."
      );
    }

    const deliveredTime = new Date(order.deliveredAt).getTime();
    const hoursSinceDelivery = (Date.now() - deliveredTime) / (60 * 60 * 1000);
    if (!Number.isFinite(deliveredTime) || hoursSinceDelivery < 0 || hoursSinceDelivery > RETURN_WINDOW_HOURS) {
      return sendOrderError(res, 409, "Return and refund requests must be submitted within 24 hours of delivery");
    }
    if (order.returnRequest) {
      return sendOrderError(res, 409, "A request has already been submitted for this order");
    }

    const type = String(req.body.type || "").trim();
    const reason = String(req.body.reason || "").trim();
    const details = String(req.body.details || "").trim();

    if (!RETURN_TYPES.includes(type) || !reason || reason.length > 160 || details.length > 1000) {
      return sendOrderError(res, 400, "Please choose an issue type and provide a valid reason");
    }
    if (type === "refund" && order.payment?.status !== "paid") {
      return sendOrderError(
        res,
        409,
        "A refund can only be requested after payment has been confirmed. You can still report a delivery or food-quality issue."
      );
    }

    order.returnRequest = {
      type,
      reason,
      details,
      status: "requested",
      requestedAt: new Date(),
    };
    await order.save();

    return res.status(201).send({
      success: true,
      message: "Your request has been sent to the Flavour Fusion team for review",
      order,
    });
  } catch (error) {
    console.error("Return request error:", error);
    return res.status(500).send({
      success: false,
      message: "Unable to submit your request",
      error: error.message,
    });
  }
};

const reviewReturnRequestController = async (req, res) => {
  try {
    const decision = String(req.body.decision || "").trim();
    const adminNote = String(req.body.adminNote || "").trim();
    if (!["approved", "rejected"].includes(decision) || adminNote.length > 1000) {
      return sendOrderError(res, 400, "Choose approve or reject and use a valid note");
    }

    const order = await orderModel.findById(req.params.id);
    if (!order) return sendOrderError(res, 404, "Order not found");
    if (!order.returnRequest || order.returnRequest.status !== "requested") {
      return sendOrderError(res, 409, "There is no pending request to review");
    }
    if (decision === "approved" && order.returnRequest.type === "refund" && order.payment?.status !== "paid") {
      return sendOrderError(res, 409, "This order has no confirmed payment to refund");
    }

    order.returnRequest.status = decision;
    order.returnRequest.reviewedAt = new Date();
    order.returnRequest.reviewedBy = req.body.id;
    order.returnRequest.adminNote = adminNote;
    await order.save();

    return res.status(200).send({
      success: true,
      message: decision === "approved" ? "Request approved" : "Request rejected",
      order,
    });
  } catch (error) {
    console.error("Review return request error:", error);
    return res.status(500).send({
      success: false,
      message: "Unable to review the request",
      error: error.message,
    });
  }
};

const resolveReturnRequestController = async (req, res) => {
  try {
    const order = await orderModel.findById(req.params.id);
    if (!order) return sendOrderError(res, 404, "Order not found");
    if (!order.returnRequest || order.returnRequest.status !== "approved") {
      return sendOrderError(res, 409, "Approve the request before resolving it");
    }

    const resolution = String(req.body.resolution || "").trim();
    const refundReference = String(req.body.refundReference || "").trim();
    if (refundReference.length > 120) {
      return sendOrderError(res, 400, "Refund reference is too long");
    }

    if (order.returnRequest.type === "refund") {
      if (resolution !== "refund_issued") {
        return sendOrderError(res, 400, "A refund request must be resolved by confirming that the refund was issued");
      }
      if (order.payment?.status !== "paid") {
        return sendOrderError(res, 409, "The order does not have a confirmed payment to refund");
      }
      order.payment.status = "refunded";
      order.payment.refundedAt = new Date();
      order.payment.refundedBy = req.body.id;
      order.returnRequest.refundReference = refundReference;
    } else if (!["replacement_provided", "issue_resolved"].includes(resolution)) {
      return sendOrderError(res, 400, "Choose replacement provided or issue resolved");
    }

    order.returnRequest.status = "resolved";
    order.returnRequest.resolution = resolution;
    order.returnRequest.resolvedAt = new Date();
    order.returnRequest.resolvedBy = req.body.id;
    await order.save();

    return res.status(200).send({
      success: true,
      message: order.returnRequest.type === "refund"
        ? "Refund recorded as issued. Keep the transfer reference for your records."
        : "Customer request marked as resolved",
      order,
    });
  } catch (error) {
    console.error("Resolve return request error:", error);
    return res.status(500).send({
      success: false,
      message: "Unable to resolve the request",
      error: error.message,
    });
  }
};

const confirmCancellationRefundController = async (req, res) => {
  try {
    if (req.body.confirmation !== "cash_refunded") {
      return sendOrderError(res, 400, "Confirm that the cash refund has actually been returned");
    }

    const order = await orderModel.findById(req.params.id);
    if (!order) return sendOrderError(res, 404, "Order not found");
    if (order.status !== "cancelled" || order.cancellation?.refundStatus !== "pending") {
      return sendOrderError(res, 409, "This order does not have a pending cancellation refund");
    }
    if (order.payment?.status !== "paid") {
      return sendOrderError(res, 409, "This order has no confirmed payment to refund");
    }

    const now = new Date();
    order.payment.status = "refunded";
    order.payment.refundedAt = now;
    order.payment.refundedBy = req.body.id;
    order.cancellation.refundStatus = "refunded";
    order.cancellation.refundConfirmedAt = now;
    order.cancellation.refundConfirmedBy = req.body.id;
    await order.save();

    return res.status(200).send({
      success: true,
      message: "Cancellation refund recorded as returned",
      order,
    });
  } catch (error) {
    console.error("Confirm cancellation refund error:", error);
    return res.status(500).send({
      success: false,
      message: "Unable to confirm the cancellation refund",
      error: error.message,
    });
  }
};

const markCashPaymentReceivedController = async (req, res) => {
  try {
    if (req.body.confirmation !== "cash_received") {
      return sendOrderError(res, 400, "Confirm cash receipt before marking this order as paid");
    }

    const order = await orderModel.findById(req.params.id);
    if (!order) return sendOrderError(res, 404, "Order not found");
    if (order.status === "cancelled") {
      return sendOrderError(res, 409, "Cash cannot be collected for a cancelled order");
    }
    if (order.payment?.method !== "cash_on_delivery") {
      return sendOrderError(res, 409, "Only Cash on Delivery orders can be confirmed through this endpoint");
    }
    if (order.status !== "delivered") {
      return sendOrderError(res, 409, "Cash can only be confirmed after the order is delivered");
    }
    if (order.payment.status !== "pending") {
      return sendOrderError(res, 409, "This payment is not awaiting cash confirmation");
    }

    order.payment.status = "paid";
    order.payment.verifiedAt = new Date();
    order.payment.verifiedBy = req.body.id;
    await order.save();

    return res.status(200).send({
      success: true,
      message: "Cash receipt confirmed; payment marked as paid",
      order,
    });
  } catch (error) {
    console.error("Confirm cash payment error:", error);
    return res.status(500).send({
      success: false,
      message: "Unable to confirm cash payment",
      error: error.message,
    });
  }
};

module.exports = {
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
};
