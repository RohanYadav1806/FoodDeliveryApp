const mongoose = require("mongoose");

const cancellationSchema = new mongoose.Schema(
  {
    reason: { type: String, trim: true, maxlength: 160 },
    details: { type: String, trim: true, maxlength: 1000 },
    cancelledAt: Date,
    cancelledBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    refundStatus: {
      type: String,
      enum: ["not_applicable", "pending", "refunded"],
      default: "not_applicable",
    },
    refundConfirmedAt: Date,
    refundConfirmedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { _id: false }
);

const returnRequestSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["refund", "replacement", "missing_items", "wrong_item", "quality_issue", "other"],
      required: true,
    },
    reason: { type: String, required: true, trim: true, maxlength: 160 },
    details: { type: String, trim: true, maxlength: 1000 },
    status: {
      type: String,
      enum: ["requested", "approved", "rejected", "resolved"],
      default: "requested",
    },
    requestedAt: { type: Date, default: Date.now },
    reviewedAt: Date,
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    adminNote: { type: String, trim: true, maxlength: 1000 },
    resolution: {
      type: String,
      enum: ["refund_issued", "replacement_provided", "issue_resolved"],
    },
    resolvedAt: Date,
    resolvedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    refundReference: { type: String, trim: true, maxlength: 120 },
  },
  { _id: false }
);

const ordersSchema = new mongoose.Schema(
  {
    items: [
      {
        title: { type: String, required: true },
        price: { type: Number, required: true },
        qty: { type: Number, default: 1 },
      },
    ],
    totalAmount: {
      type: Number,
      required: true,
    },
    deliveryFee: {
      type: Number,
      default: 49,
    },
    buyer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    deliveryAddress: {
      type: String,
    },
    platform: {
      // Older partner labels remain readable in historical orders only.
      type: String,
      enum: ["flavourfusion", "swiggy", "zepto"],
      default: "flavourfusion",
    },
    status: {
      type: String,
      enum: ["preparing", "prepared", "on the way", "delivered", "cancelled"],
      default: "preparing",
    },
    deliveredAt: Date,
    cancellation: {
      type: cancellationSchema,
      default: undefined,
    },
    returnRequest: {
      type: returnRequestSchema,
      default: undefined,
    },
    payment: {
      method: {
        type: String,
        enum: ["cash_on_delivery", "online"], // online remains for legacy records only.
        default: "cash_on_delivery",
      },
      status: {
        type: String,
        enum: ["pending", "paid", "unverified", "refunded"],
        default: "pending",
      },
      verifiedAt: Date,
      verifiedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
      refundedAt: Date,
      refundedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Orders", ordersSchema);
