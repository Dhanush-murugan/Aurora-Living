# Aurora Living — Client User Guide

Prepared for **Varsha & the Aurora Living Studio Team**.

---

## 1. Managing Your Storefront (Customer Experience)

- **Browsing & Discovery:** Visitors land on the curated Home page with Hero Banner, 7 Featured Categories, Best Sellers, Exclusive Collections, New Arrivals, Promotional Banner, Testimonials, Instagram Gallery, and Newsletter.
- **Search & Filtering:** Use the top-right Search icon or visit `/shop` to filter by Category, Price Range, Keyword, or sort by Popularity, New Arrivals, or Price.
- **Product Details:** Each product supports multiple gallery images, size/color variants, live stock status, customer review submission, related pieces, recommended cross-category pairings, and recently viewed tracking.
- **Cart & Wishlist:** Customers can save favourites to `/wishlist`, move items directly to their Shopping Bag, apply promotional codes (`AURORA10`), and see live subtotal, 18% GST, shipping (free above ₹5,000), and final total.
- **Checkout & Tracking:** Customers choose **Razorpay (UPI / Card / Net Banking)** or **Cash on Delivery**. After placement, they receive an order number (e.g., `AUR-2026-10567`) and can track updates anytime at `/track-order`.

---

## 2. Using the Admin Dashboard (`/admin`)

Sign in with your Admin credentials (`admin@auroraliving.in` / `Admin@123`).

### Overview
- View live KPIs: Total Revenue, Total Orders, Customers, Products, Pending Orders, and Completed Orders.
- Inspect **Monthly Revenue** and **Best Selling Units** interactive charts.
- Review **Low Stock Alerts** (any variant with ≤ 4 units left) so you can restock proactively.
- Review **Order Confirmation Emails** dispatched/logged by the platform.

### Products
- Click **Add Product** to create new catalog items with category, pricing, discount pricing, stock, SKU, size, color, and image path.
- Click the **Edit** icon to update prices, discounts, stock, or collection flags.
- Click the **Delete** icon to remove unused products (items linked to historical orders are safely archived instead of deleted so sales history stays intact).

### Orders
- View every customer order with shipping address, phone, payment method, payment verification status, and final total.
- Change the order status dropdown (`PENDING`, `CONFIRMED`, `PROCESSING`, `SHIPPED`, `DELIVERED`, `CANCELLED`). Every change automatically appends a timestamped tracking event visible on `/track-order`.

### Customers
- View all registered customers, order counts, and lifetime spend.
- Suspend or reactivate customer accounts when needed.

### Marketing
- **Coupons:** Create percentage or flat-rupee coupons with minimum order value, maximum discount cap, and usage limit. Pause or delete coupons anytime.
- **Banners:** Add promotional or hero banners; active banners reflect directly on the Homepage.

### Reports
- Inspect **Weekly Sales Performance** and the **Best Selling Products Breakdown** table.
- Click **Export Orders CSV** to download an Excel-ready order ledger.
