# MERN E-commerce with Razorpay (Test Mode)

## Requirements
- Node.js 20+
- MongoDB local or MongoDB Atlas
- Razorpay account with Test Mode API keys

## Setup

### 1. Backend
```bash
cd backend
cp .env.example .env
# Edit .env and set MONGO_URI, RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET
npm install
npm run seed
npm run dev
```
Backend: http://localhost:5000

### 2. Frontend
Open a second terminal:
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
Frontend: http://localhost:5173

## Demo user
This learning project uses a fixed demo user ID (`demo-user-001`) so you can test the cart without implementing login. Do not deploy this identity model to production. Replace it with authenticated user identity before real customer use.

## Test payment
Use Razorpay **Test Mode** keys. The frontend checkout opens Razorpay Standard Checkout. Use the test payment methods and credentials shown in your Razorpay Dashboard/documentation. Never put the Key Secret in the frontend.

## APIs
- `GET /api/products`
- `POST /api/products` (demo seed/admin endpoint; protect before production)
- `GET /api/cart`
- `POST /api/cart/add` `{ "productId": "..." }`
- `PUT /api/cart/update` `{ "productId": "...", "action": "increase" | "decrease" }`
- `DELETE /api/cart/remove/:productId`
- `POST /api/payment/create-order`
- `POST /api/payment/verify`

## Payment notes
- Backend calculates the amount from current MongoDB product prices and cart quantities.
- Amounts are converted from INR to paise.
- Backend verifies the Razorpay HMAC signature and fetches the payment to check it is captured, for the expected order, amount and currency.
- Configure automatic capture in Razorpay for this demo, or implement a server-side capture flow.
- Production systems should also use verified Razorpay webhooks, authentication, idempotency, atomic inventory updates/reservations, rate limiting, validation, and proper order/customer/shipping models.
- A failed or invalid verification request does not mark an order as failed; payment failure should be reconciled using a verified webhook or Razorpay API.
