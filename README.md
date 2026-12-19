# 🍽️ Flavour Fusion
### Full-Stack Food Ordering Application

Flavour Fusion is a full-stack food ordering application built using **React.js, Node.js, Express.js and MongoDB**. It provides a platform where users can explore food items, browse restaurants, manage their shopping carts, place orders and track their purchases.

The application also implements order cancellation, post-delivery issue reporting and an administrative workflow for reviewing refund and replacement requests.

## 📸 Application Screenshots

### Home Page
![Flavour Fusion Homepage](docs\HomePage.png)

### Food Menu
![Food Menu](docs/menu.png)

### Restaurant Listings
![Restaurant Listings](docs\Restaurants.png)

### User Sign In
![User Sign In](docs\CreateAccount.png)

### User Registration
![User Registration](docs\Register.png)

## ✨ Key Features

### Customer Features
- User registration and authentication.
- Login using email address or phone number.
- Browse available food items and restaurants.
- Search and category-based food filtering.
- Shopping cart with item quantity management.
- Checkout and order placement.
- Order history and delivery status tracking.
- Cancel orders while they are in the preparation stage.
- Submit post-delivery issue and refund requests within 24 hours of delivery.

### Admin Features
- View and manage customer orders.
- Update order statuses throughout the delivery process.
- Confirm Cash-on-Delivery payment collection.
- Review and approve or reject cancellation and return requests.
- Record completed refunds and replacement resolutions.

### Order and Payment Management
- Orders are placed directly through Flavour Fusion.
- Cash on Delivery is the currently supported payment method.
- Payment remains pending until an administrator confirms cash receipt.
- Refunds are recorded as completed only after an administrator confirms that the money has actually been returned.
- Order cancellation and post-delivery requests follow defined eligibility rules.

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, JavaScript, CSS |
| Frontend Tooling | Vite |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose ODM |
| Authentication | JSON Web Tokens (JWT), bcryptjs |
| API Communication | REST APIs |
| Testing | Node.js Built-in Test Runner |
| Version Control | Git, GitHub |

## 🏗️ Application Architecture

The application follows a client-server architecture. The React frontend communicates with the Express backend through REST APIs, while MongoDB stores user, food, restaurant and order information.

```text
             React Frontend
                   |
                   |
             REST API Calls
                   |
                   v
             Express Server
                   |
          ---------------------
          |         |         |
        Routes  Controllers  Middleware
          |         |         |
          ---------------------
                   |
                   v
             Mongoose ODM
                   |
                   v
                MongoDB
```

## 📁 Project Structure

The frontend and backend are organized into separate modules to maintain clear responsibilities and make the application easier to maintain.

```text
FlavourFusion/
│
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── data/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   │
│   ├── index.html
│   └── vite.config.js
│
├── config/
│   └── db.js
│
├── controllers/
│
├── middlewares/
│   ├── authMiddleware.js
│   └── adminMiddleware.js
│
├── models/
│
├── routes/
│
├── scripts/
│
├── tests/
│
├── docs/
│   └── screenshots/
│
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
└── server.js
```

### Frontend Organization

The React frontend separates application responsibilities into reusable components, pages, custom hooks and service modules.

| Directory | Responsibility |
|---|---|
| `components/` | Reusable interface elements such as Navbar, Cart, FoodCard and AuthModal |
| `pages/` | Application screens such as Home, Menu, Restaurants and Orders |
| `hooks/` | Reusable application logic for authentication, cart, catalogue, order history and notifications |
| `services/` | API communication and service functions |
| `data/` | Default catalogue data, constants and formatting utilities |

### Backend Organization

The Express backend follows a modular route-controller-model structure.

| Directory | Responsibility |
|---|---|
| `routes/` | Defines REST API endpoints |
| `controllers/` | Handles application logic and request processing |
| `models/` | Defines MongoDB schemas using Mongoose |
| `middlewares/` | Handles authentication and administrative authorization |
| `config/` | Manages database configuration |
| `scripts/` | Contains database maintenance and migration scripts |
| `tests/` | Contains automated backend tests |

## 🔄 Order Management Workflow

### 1. Order Placement

1. An authenticated customer adds food items to the cart.
2. The customer proceeds to checkout.
3. The backend validates the order details and payment method.
4. The order is saved in MongoDB.
5. The order is initially assigned the `preparing` status.
6. Cash-on-Delivery payment remains `pending` until receipt is confirmed.

### 2. Order Cancellation

- Customers can cancel orders while they are still in the preparation stage.
- A cancellation reason and timestamp are stored with the order.
- Orders that have progressed beyond the permitted cancellation stage cannot be cancelled through the customer cancellation endpoint.
- Any applicable refund is tracked separately.

### 3. Return and Refund Requests

Customers can submit an issue or return request within 24 hours after delivery.

Supported request types include:

- Missing items
- Incorrect items
- Food quality issues
- Refund requests
- Replacement requests
- Other order-related issues

The administrator reviews each request and can approve or reject it. Approved requests must subsequently be marked as resolved.

Refunds are marked as completed only after the administrator confirms that the refund has actually been issued.

## 🔌 REST API Overview

All backend endpoints use the `/api/v1` prefix.

### Authentication APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/v1/auth/register` | Register a new user |
| POST | `/api/v1/auth/login` | Login using email |
| POST | `/api/v1/auth/login-phone` | Login using phone number |

### Food APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/food/getAll` | Retrieve all food items |
| GET | `/api/v1/food/get/:id` | Retrieve a food item by ID |
| GET | `/api/v1/food/getByResturant/:id` | Retrieve food items by restaurant |
| POST | `/api/v1/food/create` | Create a food item |
| PUT | `/api/v1/food/update/:id` | Update a food item |
| DELETE | `/api/v1/food/delete/:id` | Delete a food item |

### Restaurant and Category APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/resturant/getAll` | Retrieve all restaurants |
| GET | `/api/v1/resturant/get/:id` | Retrieve a restaurant by ID |
| POST | `/api/v1/resturant/create` | Create a restaurant |
| DELETE | `/api/v1/resturant/delete/:id` | Delete a restaurant |
| GET | `/api/v1/category/getAll` | Retrieve all categories |
| POST | `/api/v1/category/create` | Create a category |
| PUT | `/api/v1/category/update/:id` | Update a category |
| DELETE | `/api/v1/category/delete/:id` | Delete a category |

### Order APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/v1/order/place` | Place a new order |
| GET | `/api/v1/order/history` | Retrieve authenticated customer's orders |
| GET | `/api/v1/order/all` | Retrieve all orders (Admin) |
| POST | `/api/v1/order/:id/cancel` | Cancel an eligible order |
| POST | `/api/v1/order/:id/return` | Submit an issue or return request |
| PUT | `/api/v1/order/status/:id` | Update order status (Admin) |
| PUT | `/api/v1/order/payment/:id` | Confirm cash collection (Admin) |
| PUT | `/api/v1/order/return/:id/review` | Review a return request (Admin) |
| PUT | `/api/v1/order/return/:id/resolve` | Resolve an approved request (Admin) |
| PUT | `/api/v1/order/cancellation/:id/refund` | Confirm a cancellation refund (Admin) |

Protected endpoints require authentication. Administrative endpoints additionally require administrator authorization.

## ⚙️ Installation and Setup

### Prerequisites

Make sure the following are installed:

- Node.js
- npm
- MongoDB Community Server or an accessible MongoDB instance
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/RohanYadav1806/FoodApp.git
```

Navigate to the project directory:

```bash
cd FoodApp
```

### 2. Install Dependencies

```bash
npm install
```

This installs the dependencies defined in `package.json` and `package-lock.json`.

### 3. Configure Environment Variables

Create a local `.env` file using the example configuration.

**Windows PowerShell:**

```powershell
Copy-Item .env.example .env
```

Open the newly created `.env` file and configure:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/flavourfusion
JWT_SECRET=replace_with_a_long_random_secret
```

| Variable | Description |
|---|---|
| `PORT` | Port on which the Express server runs |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign and verify JWT authentication tokens |

Replace the JWT placeholder with a randomly generated secret and configure the MongoDB connection string for your environment.

**Security:** Never commit your actual `.env` file, database credentials or JWT secret. Only `.env.example` should be included in the repository.

### 4. Start the Development Servers

Run:

```bash
npm run dev
```

This command starts the Express backend and React development server together.

| Service | Local URL |
|---|---|
| React + Vite Frontend | http://localhost:5173 |
| Express Backend | http://localhost:5000 |

During development, Vite proxies API and image requests to the Express server.

### 5. Run the Production Build

Generate the React production assets:

```bash
npm run build
```

The compiled frontend is generated in:

```text
client/dist/
```

### 6. Start the Production Application

After successfully generating the frontend build, run:

```bash
npm start
```

Express serves the compiled React frontend.

Open:

```text
http://localhost:5000
```

## 🧪 Running Tests

The backend test suite uses Node.js's built-in test runner.

Run:

```bash
npm test
```

The order controller tests cover:

- New order creation and payment status.
- Rejection of unsupported online payments.
- Rejection of unsupported third-party ordering platforms.
- Invalid cart validation.
- Cash collection confirmation.
- Customer order cancellation.
- Order ownership validation.
- Post-delivery request eligibility.
- Administrative request review and resolution.
- Refund confirmation.

The current controller tests use mocked database models. They do not replace integration testing against a running MongoDB instance.

## 🔐 Security and Data Handling

- Passwords are hashed using bcryptjs.
- JWT-based authentication is used for protected API operations.
- Authentication middleware verifies user tokens.
- Administrative operations use separate authorization middleware.
- Customer order operations are scoped to the authenticated user.
- Sensitive environment variables are excluded from version control through `.gitignore`.

## ⚠️ Current Limitations

- No live payment gateway is connected. Cash on Delivery is the currently supported payment method.
- Payment collection is confirmed manually by an administrator.
- Refunds are manually processed and recorded by administrators; the application does not directly transfer money or integrate with a payment provider.
- Swiggy and Zepto API integrations are not implemented. New orders are placed directly through Flavour Fusion.
- Return and replacement requests use an administrative review and resolution workflow; physical item pickup is not integrated.
- Some food and restaurant entries are bundled fallback/demo data. Homepage statistics are illustrative display values, not live platform analytics.
- The application has not been presented as a deployed production service.

## 📌 Repository

GitHub: [RohanYadav1806/FoodApp](https://github.com/RohanYadav1806/FoodApp)

---

**Flavour Fusion**  
A Full-Stack Web Development Project built with React.js, Node.js, Express.js and MongoDB.