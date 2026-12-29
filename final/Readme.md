
# BeanCo — Express.js E-Commerce Web Application

**Course:** Web Technologies — Final Project (Assignment 02)  
**Student:** Ruhma Zahid  
**Roll No:** `FA24-BCS-097`  
**Repository:** `https://github.com/RuhmaZahid/WEBTECH_FA24-BCS-097.git`

## Student Parameters
Calculated from roll number `FA24-BCS-097` (`N = 97`):
- **Seeded Products (`P`):** `10`
- **Max Quantity per Product (`Q`):** `5` — `(97 mod 5) + 3`
- **Free Shipping Threshold (`T`):** `Rs. 9,700` (flat shipping fee of `Rs. 200` below threshold)

---

## Tech Stack
- **Backend:** Node.js, Express.js
- **Database:** MongoDB with Mongoose
- **Templating:** EJS with reusable header/footer partials
- **State & Feedback:** `express-session` (`httpOnly`, `SameSite=Lax`, 1-hour cookie), `connect-flash`
- **Config:** `dotenv`

---

## Project Structure
```text
final/
├── app.js                 # Express server entry point & middleware setup
├── seed.js                # Idempotent database seed script (10 products)
├── package.json
├── .env.example           # Environment variable template (do not commit .env)
├── middleware/
│   └── custom.js          # requestLogger & attachLocals (cartCount, flash)
├── models/
│   └── Product.js         # Mongoose Product schema
├── routes/
│   ├── products.js        # GET / and GET /products/:id
│   └── cart.js            # GET /cart, POST /add/:id, /update/:id, /remove/:id, /clear
├── views/
│   ├── partials/
│   │   ├── header.ejs
│   │   └── footer.ejs
│   ├── index.ejs          # Product catalog grid
│   ├── product.ejs        # Product detail page
│   ├── cart.ejs           # Shopping cart & order summary
│   └── error.ejs          # Styled 404 / 500 error page
└── public/
    └── style.css
