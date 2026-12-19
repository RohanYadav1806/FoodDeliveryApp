const test = require("node:test");
const assert = require("node:assert/strict");
const Module = require("node:module");

const savedOrders = [];

class MockOrder {
  constructor(data) {
    Object.assign(this, data);
    this._id = `test-order-${savedOrders.length + 1}`;
    savedOrders.push(this);
  }

  async save() {
    return this;
  }

  static async findById(id) {
    return savedOrders.find((order) => order._id === id) || null;
  }

  static async findOne(query) {
    return savedOrders.find((order) => (
      order._id === query._id && String(order.buyer) === String(query.buyer)
    )) || null;
  }
}

const mockUserModel = {
  async findById() {
    return { address: "Test address" };
  },
};

function mockModule(relativePath, exportsValue) {
  const resolved = require.resolve(relativePath);
  const mocked = new Module(resolved);
  mocked.filename = resolved;
  mocked.loaded = true;
  mocked.exports = exportsValue;
  require.cache[resolved] = mocked;
}

mockModule("../models/oderModel", MockOrder);
mockModule("../models/usermodel", mockUserModel);
const {
  placeOrderController,
  markCashPaymentReceivedController,
  cancelOrderController,
  createReturnRequestController,
  reviewReturnRequestController,
  resolveReturnRequestController,
  confirmCancellationRefundController,
  updateOrderStatusController,
} = require("../controllers/orderController");

function makeResponse() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    send(body) {
      this.body = body;
      return this;
    },
  };
}

function makeOrder(overrides = {}) {
  return new MockOrder({
    items: [{ title: "Veg Burger", price: 150, qty: 1 }],
    totalAmount: 199,
    buyer: "user-1",
    status: "preparing",
    payment: { method: "cash_on_delivery", status: "pending" },
    ...overrides,
  });
}

const validCart = [{ title: "Veg Burger", price: 150, qty: 2 }];

test("new order defaults to Flavour Fusion and pending Cash on Delivery", async () => {
  const beforeCount = savedOrders.length;
  const req = { body: { id: "user-1", cart: validCart } };
  const res = makeResponse();

  await placeOrderController(req, res);

  assert.equal(res.statusCode, 201);
  assert.equal(savedOrders.length, beforeCount + 1);
  assert.equal(res.body.order.platform, "flavourfusion");
  assert.deepEqual(res.body.order.payment, {
    method: "cash_on_delivery",
    status: "pending",
  });
  assert.equal(res.body.order.totalAmount, 349);
});

test("online payment cannot create an order before a gateway is configured", async () => {
  const beforeCount = savedOrders.length;
  const res = makeResponse();

  await placeOrderController(
    { body: { id: "user-1", cart: validCart, paymentMethod: "online" } },
    res
  );

  assert.equal(res.statusCode, 409);
  assert.equal(savedOrders.length, beforeCount);
});

test("third-party platform labels are rejected", async () => {
  const beforeCount = savedOrders.length;
  const res = makeResponse();

  await placeOrderController(
    { body: { id: "user-1", cart: validCart, platform: "swiggy" } },
    res
  );

  assert.equal(res.statusCode, 409);
  assert.equal(savedOrders.length, beforeCount);
});

test("invalid cart quantities are rejected", async () => {
  const beforeCount = savedOrders.length;
  const res = makeResponse();

  await placeOrderController(
    { body: { id: "user-1", cart: [{ title: "Burger", price: 100, qty: 0 }] } },
    res
  );

  assert.equal(res.statusCode, 400);
  assert.equal(savedOrders.length, beforeCount);
});

test("cash payment cannot be marked paid without explicit receipt confirmation", async () => {
  const order = savedOrders[0];
  const res = makeResponse();

  await markCashPaymentReceivedController(
    { params: { id: order._id }, body: { id: "admin-1" } },
    res
  );

  assert.equal(res.statusCode, 400);
  assert.equal(order.payment.status, "pending");
});

test("cash cannot be confirmed before the order is delivered", async () => {
  const order = makeOrder({ status: "preparing" });
  const res = makeResponse();

  await markCashPaymentReceivedController({
    params: { id: order._id },
    body: { id: "admin-1", confirmation: "cash_received" },
  }, res);

  assert.equal(res.statusCode, 409);
  assert.equal(order.payment.status, "pending");
});

test("admin confirmation records the verifier and timestamp", async () => {
  const order = savedOrders[0];
  order.status = "delivered";
  order.deliveredAt = new Date();
  const res = makeResponse();

  await markCashPaymentReceivedController(
    {
      params: { id: order._id },
      body: { id: "admin-1", confirmation: "cash_received" },
    },
    res
  );

  assert.equal(res.statusCode, 200);
  assert.equal(order.payment.status, "paid");
  assert.equal(order.payment.verifiedBy, "admin-1");
  assert.ok(order.payment.verifiedAt instanceof Date);
});

test("customer can cancel an order while it is preparing", async () => {
  const order = makeOrder();
  const res = makeResponse();

  await cancelOrderController({
    params: { id: order._id },
    body: { id: "user-1", reason: "I placed this order by mistake", details: "Please cancel it." },
  }, res);

  assert.equal(res.statusCode, 200);
  assert.equal(order.status, "cancelled");
  assert.equal(order.cancellation.reason, "I placed this order by mistake");
  assert.equal(order.cancellation.refundStatus, "not_applicable");
  assert.ok(order.cancellation.cancelledAt instanceof Date);
});

test("cancellation is rejected after the order moves out of preparing", async () => {
  const order = makeOrder({ status: "on the way" });
  const res = makeResponse();

  await cancelOrderController({
    params: { id: order._id },
    body: { id: "user-1", reason: "Changed my mind" },
  }, res);

  assert.equal(res.statusCode, 409);
  assert.equal(order.status, "on the way");
  assert.equal(order.cancellation, undefined);
});

test("a customer cannot cancel another customer's order", async () => {
  const order = makeOrder({ buyer: "user-2" });
  const res = makeResponse();

  await cancelOrderController({
    params: { id: order._id },
    body: { id: "user-1", reason: "Changed my mind" },
  }, res);

  assert.equal(res.statusCode, 404);
  assert.equal(order.status, "preparing");
});

test("cancelling an order with confirmed cash creates a pending refund task", async () => {
  const order = makeOrder({ payment: { method: "cash_on_delivery", status: "paid" } });
  const res = makeResponse();

  await cancelOrderController({
    params: { id: order._id },
    body: { id: "user-1", reason: "Address issue" },
  }, res);

  assert.equal(res.statusCode, 200);
  assert.equal(order.payment.status, "paid");
  assert.equal(order.cancellation.refundStatus, "pending");
});

test("admin confirms cancellation refund only after cash is returned", async () => {
  const order = makeOrder({
    status: "cancelled",
    payment: { method: "cash_on_delivery", status: "paid" },
    cancellation: { refundStatus: "pending" },
  });
  const res = makeResponse();

  await confirmCancellationRefundController({
    params: { id: order._id },
    body: { id: "admin-1", confirmation: "cash_refunded" },
  }, res);

  assert.equal(res.statusCode, 200);
  assert.equal(order.payment.status, "refunded");
  assert.equal(order.cancellation.refundStatus, "refunded");
  assert.equal(order.cancellation.refundConfirmedBy, "admin-1");
});

test("return request is accepted for a delivered order within 24 hours", async () => {
  const order = makeOrder({ status: "delivered", deliveredAt: new Date(Date.now() - 60 * 60 * 1000) });
  const res = makeResponse();

  await createReturnRequestController({
    params: { id: order._id },
    body: { id: "user-1", type: "wrong_item", reason: "I received the wrong item", details: "I ordered a paneer wrap." },
  }, res);

  assert.equal(res.statusCode, 201);
  assert.equal(order.returnRequest.status, "requested");
  assert.equal(order.returnRequest.type, "wrong_item");
});

test("return request is rejected before delivery", async () => {
  const order = makeOrder({ status: "preparing" });
  const res = makeResponse();

  await createReturnRequestController({
    params: { id: order._id },
    body: { id: "user-1", type: "quality_issue", reason: "Food quality issue" },
  }, res);

  assert.equal(res.statusCode, 409);
  assert.equal(order.returnRequest, undefined);
});

test("return request is rejected after the 24-hour window", async () => {
  const order = makeOrder({
    status: "delivered",
    deliveredAt: new Date(Date.now() - 25 * 60 * 60 * 1000),
  });
  const res = makeResponse();

  await createReturnRequestController({
    params: { id: order._id },
    body: { id: "user-1", type: "quality_issue", reason: "Food quality issue" },
  }, res);

  assert.equal(res.statusCode, 409);
  assert.equal(order.returnRequest, undefined);
});



test("return request is rejected when an older delivered order has no delivery timestamp", async () => {
  const order = makeOrder({ status: "delivered" });
  const res = makeResponse();

  await createReturnRequestController({
    params: { id: order._id },
    body: { id: "user-1", type: "quality_issue", reason: "Food quality issue" },
  }, res);

  assert.equal(res.statusCode, 409);
  assert.equal(order.returnRequest, undefined);
});

test("a second return request cannot be opened for the same order", async () => {
  const order = makeOrder({
    status: "delivered",
    deliveredAt: new Date(Date.now() - 60 * 60 * 1000),
    returnRequest: { type: "quality_issue", reason: "Food quality issue", status: "requested" },
  });
  const res = makeResponse();

  await createReturnRequestController({
    params: { id: order._id },
    body: { id: "user-1", type: "wrong_item", reason: "Wrong item" },
  }, res);

  assert.equal(res.statusCode, 409);
  assert.equal(order.returnRequest.type, "quality_issue");
});

test("refund request cannot be opened until payment is confirmed", async () => {
  const order = makeOrder({
    status: "delivered",
    deliveredAt: new Date(Date.now() - 60 * 60 * 1000),
  });
  const res = makeResponse();

  await createReturnRequestController({
    params: { id: order._id },
    body: { id: "user-1", type: "refund", reason: "I would like a refund" },
  }, res);

  assert.equal(res.statusCode, 409);
  assert.equal(order.returnRequest, undefined);
});

test("admin can approve and resolve a paid refund request", async () => {
  const order = makeOrder({
    status: "delivered",
    deliveredAt: new Date(Date.now() - 60 * 60 * 1000),
    payment: { method: "cash_on_delivery", status: "paid" },
    returnRequest: {
      type: "refund",
      reason: "Food quality issue",
      details: "The meal arrived damaged.",
      status: "requested",
    },
  });
  const reviewRes = makeResponse();

  await reviewReturnRequestController({
    params: { id: order._id },
    body: { id: "admin-1", decision: "approved", adminNote: "Refund approved after review." },
  }, reviewRes);

  assert.equal(reviewRes.statusCode, 200);
  assert.equal(order.returnRequest.status, "approved");

  const resolveRes = makeResponse();
  await resolveReturnRequestController({
    params: { id: order._id },
    body: { id: "admin-1", resolution: "refund_issued", refundReference: "CASH-REF-001" },
  }, resolveRes);

  assert.equal(resolveRes.statusCode, 200);
  assert.equal(order.returnRequest.status, "resolved");
  assert.equal(order.returnRequest.resolution, "refund_issued");
  assert.equal(order.payment.status, "refunded");
  assert.equal(order.payment.refundedBy, "admin-1");
});

test("refund is not marked refunded when an admin only approves the request", async () => {
  const order = makeOrder({
    status: "delivered",
    payment: { method: "cash_on_delivery", status: "paid" },
    returnRequest: { type: "refund", reason: "Quality issue", status: "requested" },
  });
  const res = makeResponse();

  await reviewReturnRequestController({
    params: { id: order._id },
    body: { id: "admin-1", decision: "approved" },
  }, res);

  assert.equal(res.statusCode, 200);
  assert.equal(order.returnRequest.status, "approved");
  assert.equal(order.payment.status, "paid");
});

test("admin cannot mark a refund as issued before approving the request", async () => {
  const order = makeOrder({
    status: "delivered",
    payment: { method: "cash_on_delivery", status: "paid" },
    returnRequest: { type: "refund", reason: "Quality issue", status: "requested" },
  });
  const res = makeResponse();

  await resolveReturnRequestController({
    params: { id: order._id },
    body: { id: "admin-1", resolution: "refund_issued" },
  }, res);

  assert.equal(res.statusCode, 409);
  assert.equal(order.payment.status, "paid");
});

test("admin delivery status update records when the order was delivered", async () => {
  const order = makeOrder({ status: "on the way" });
  const res = makeResponse();

  await updateOrderStatusController({
    params: { id: order._id },
    body: { status: "delivered" },
  }, res);

  assert.equal(res.statusCode, 200);
  assert.equal(order.status, "delivered");
  assert.ok(order.deliveredAt instanceof Date);
});


test("admin cancellation of a paid order creates a pending refund task", async () => {
  const order = makeOrder({ payment: { method: "cash_on_delivery", status: "paid" } });
  const res = makeResponse();

  await updateOrderStatusController({
    params: { id: order._id },
    body: { id: "admin-1", status: "cancelled" },
  }, res);

  assert.equal(res.statusCode, 200);
  assert.equal(order.status, "cancelled");
  assert.equal(order.cancellation.reason, "Cancelled by administrator");
  assert.equal(order.cancellation.refundStatus, "pending");
});
