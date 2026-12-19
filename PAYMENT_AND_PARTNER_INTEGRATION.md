# Payment and partner-ordering behavior

## Current supported checkout behavior

- Flavour Fusion is the only supported order source.
- The frontend does not offer Swiggy or Zepto as checkout destinations.
- The `/api/v1/order/place` endpoint rejects third-party platform labels.
- Cash on Delivery is the only available payment method until a gateway is configured.
- New orders are created with `payment.method = cash_on_delivery` and `payment.status = pending`.
- Creating an order never marks its payment as paid.

## Manual Cash-on-Delivery confirmation

After cash has actually been received, an administrator can confirm it:

```http
PUT /api/v1/order/payment/ORDER_ID
Authorization: Bearer ADMIN_JWT
Content-Type: application/json

{"confirmation":"cash_received"}
```

The endpoint requires both JWT authentication and the existing admin middleware. The controller records `payment.status = paid`, `payment.verifiedAt`, and `payment.verifiedBy`. The explicit confirmation value is required.

## Existing database records

Previous application code wrote `payment.method = online` and `payment.status = paid` without checking a payment gateway. The Orders screen displays those old combinations as **Unverified** even if the migration has not been run.

Run this once from the project root after confirming `.env` points to the intended database:

```powershell
npm run migrate:legacy-payments
```

The migration only changes matching `online/paid` records to `online/unverified`. It does not delete orders or change their totals, items, delivery address, or order status.

## Swiggy and Zepto

No partner API calls are implemented. Real integration requires official partner access, credentials, a permitted API contract, and agreement on catalog, pricing, order acceptance, delivery, cancellation, and status synchronization. Until those are available, the app places Flavour Fusion orders only and clearly labels old Swiggy/Zepto selections as historical labels rather than live integrations.
