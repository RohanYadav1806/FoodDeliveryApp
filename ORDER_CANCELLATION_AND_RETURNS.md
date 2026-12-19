# Order cancellation and post-delivery requests

Flavour Fusion now supports customer cancellations, post-delivery issue requests, and an admin review/resolution flow. These actions are stored on the existing MongoDB order document; no separate database collection is required.

## Customer flow

### Cancel an order

- A customer can cancel an order only while its status is `preparing`.
- The customer chooses a reason and may add a note.
- The API checks that the order belongs to the signed-in customer.
- A successful cancellation changes the order status to `cancelled` and records who cancelled it and when.
- Once an order is `prepared`, `on the way`, or `delivered`, the customer cannot cancel it through this screen.
- If cash was already recorded as received, cancellation creates a pending cash-refund task. If payment is still pending, no refund is expected.

### Report an issue or request a refund

Food is perishable, so the website does not claim to provide a physical pickup/return service. The **Return / report an issue** action is a post-delivery support request. The customer can select:

- Missing items
- Wrong item
- Food quality issue
- Replacement
- Refund
- Other

A request can be submitted only when all of these conditions are met:

1. The order status is `delivered`.
2. The backend has a `deliveredAt` timestamp.
3. The request is submitted within 24 hours of delivery.
4. No earlier request has already been submitted for that order.

A refund request is accepted only when the order payment is already recorded as `paid`. Cash-on-delivery orders remain `pending` until an admin confirms that cash was actually collected.

## Admin flow

A signed-in account whose `usertype` is `admin` sees **Manage Orders** instead of **My Orders** in the navigation. The admin view loads all orders and exposes the available review actions:

1. Move an order through its fulfilment statuses with **Mark prepared**, **Mark on the way**, and **Mark delivered**. The delivery action stores `deliveredAt`.
2. For a delivered Cash-on-Delivery order, use **Confirm cash received** only after the customer has actually paid. This changes payment from `pending` to `paid`.
3. Review a new customer request and approve or reject it. An optional note is saved for the customer.
4. For an approved refund, return the money outside the app first, then use **Confirm refund issued**. This changes the payment state to `refunded` and records the admin and timestamp. It does not initiate a bank transfer.
5. For an approved replacement, use **Confirm replacement provided** after the replacement has actually been supplied.
6. For other issue types, use **Mark issue resolved** only after the issue has been handled.
7. If a cancelled order had a confirmed COD payment, return the cash first and then use **Confirm cancellation refund returned**.

Admin-only routes are protected by `authMiddleware` and `adminMiddleware`. The customer routes always query by both the order ID and the authenticated buyer ID.

## API routes

All paths below are relative to `/api/v1`.

| Method | Path | Access | Purpose |
|---|---|---|---|
| POST | `/order/:id/cancel` | Signed-in customer, own order | Cancel while preparing |
| POST | `/order/:id/return` | Signed-in customer, own order | Submit a post-delivery issue/refund request |
| PUT | `/order/return/:id/review` | Admin | Approve or reject a request |
| PUT | `/order/return/:id/resolve` | Admin | Record refund/replacement/issue resolution |
| PUT | `/order/cancellation/:id/refund` | Admin | Confirm cash returned after cancellation |
| GET | `/order/history` | Signed-in customer | View own order history |
| GET | `/order/all` | Admin | View all orders and requests |

The legacy `POST /food/orderStatus/:id` route now uses the same order-status controller as `PUT /order/status/:id`. Admins can update an order to one of the supported fulfilment statuses. When delivery is recorded, the backend stores `deliveredAt`; that timestamp starts the 24-hour request window. Cancelled and delivered orders are treated as closed.

## Important limitations

- This is a manual customer-service and cash-refund workflow. It is not connected to a payment provider and does not transfer money.
- The app does not arrange food pickup or reverse logistics. The admin reviews the evidence and records the agreed resolution.
- Historical delivered orders created before `deliveredAt` was added do not have a trustworthy delivery time. The app asks customers to contact support for those records rather than guessing the start of the 24-hour window.
- Existing orders are retained. The new request fields are optional and are created only when a customer takes the related action.

## Test

Run the controller regression tests from the project root:

```bash
npm test
```
