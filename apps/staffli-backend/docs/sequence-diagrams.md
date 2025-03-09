# Order flow

```mermaid
sequenceDiagram
    participant User
    participant Frontend as Webapp Frontend
    participant Backend as Webapp Backend
    participant Stripe as Stripe
    User ->> Frontend: Adds items to cart
    User ->> Frontend: Proceeds to checkout
    Frontend ->> Backend: Submits order details (cart + shipping)
    Backend ->> Backend: Stores order in DB (status: pending)
    Backend ->> Stripe: Creates Payment Intent
    Stripe -->> Backend: Returns Payment Intent client secret
    Backend -->> Frontend: Returns Payment Intent client secret
    Frontend ->> Frontend: Renders Stripe embedded components
    User ->> Frontend: Completes payment via Stripe
    Frontend ->> Stripe: Submits payment using client secret
    Stripe -->> Frontend: Redirects to confirmation URL
    Frontend ->> Backend: Confirms payment status
    Backend ->> Stripe: Verifies Payment Intent status
    Stripe -->> Backend: Returns payment status
    Backend ->> Backend: Updates order status in DB
    Backend -->> Frontend: Returns final order status
    Frontend ->> User: Displays success or failure message
    Backend ->> Backend: Triggers post-payment actions
```
