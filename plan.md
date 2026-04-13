# VISTA - Rongo Uni Marketplace Implementation Plan

## 1. Goal
Build a complete university marketplace with vendor approval, guest checkout, and admin management.

## 2. Technical Stack
- React 19, Vite, Tailwind CSS
- Lucide React (Icons), Framer Motion (Animations), Sonner (Toasts)
- Shadcn UI (Components)

## 3. Core Features & Components

### A. Navigation & Layout
- `Navbar`: Search bar, Cart icon, User menu, Wishlist link.
- `Footer`: Quick links, Contact info.

### B. Buyer Experience
- `Hero`: High-impact banner for university students.
- `CategoryChips`: Horizontal scrolling (Boutique, Food, Electronics, Books, Services, Clothing, Fresh Produce).
- `ProductGrid`: "Latest Discoveries" with `ProductCard`.
- `ProductCard`: Images, rating, KSh price, "Add to Cart", Heart icon (Wishlist).
- `ProductPage`: Detailed view with categories and condition filters (New/Used).
- `CartSheet`: Manage items in cart.
- `CheckoutPage`: 
  - Guest checkout supported.
  - Fields: Hostel, Room Number, Contact Number.
  - Payment: M-PESA or Cash.

### C. Authentication
- `AuthModal`: Tabs for Login/Register.
- `RegisterForm`: Option for Buyer or Vendor.

### D. Vendor Portal
- `VendorDashboard`: Stats (Sales, Orders, Products).
- `ProductManagement`: List, Add, Edit, Delete products.
- `OrderTracking`: Track student orders.
- `ApprovalBanner`: Show "Pending Admin Approval" if `isApproved` is false.

### E. Admin Dashboard
- `AdminAnalytics`: Revenue (10% commission), total orders.
- `VendorManagement`: List vendors, Approve/Reject buttons.
- `OrderControl`: Change order status (Pending, Paid, Delivered).

## 4. Implementation Steps

1. **State Management**: Use `useState` and `useEffect` with `localStorage` for cart, wishlist, and mock auth.
2. **Data Seed**: 18 products across categories.
3. **UI Implementation**:
   - `App.tsx`: Routing and Global Layout.
   - `components/`: Modular UI pieces.
   - `pages/`: Home, Products, Checkout, Dashboards.
4. **Mock Backend Logic**:
   - Guest checkout stores order with hostel details.
   - Vendor approval logic (admin can toggle `isApproved`).
   - 10% commission calculation for Admin stats.

## 5. Design Principles (ui-ux-pro-max)
- **Palette**: E-commerce (Emerald/Orange).
- **Typography**: Inter (Modern/Clean).
- **UX**: 8pt grid, mobile-first, clear feedback with Sonner.
- **Accessibility**: ARIA labels, semantic HTML.
