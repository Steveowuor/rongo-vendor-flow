export type Category = 'Boutique' | 'Food Products' | 'Electronics' | 'Books' | 'Services' | 'Clothing' | 'Fresh Produce';
export type Condition = 'New' | 'Used';
export type OrderStatus = 'Pending' | 'Paid' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';
export type UserRole = 'Buyer' | 'Vendor' | 'Admin';

export interface Product {
  id: string;
  name: string;
  price: number;
  category: Category;
  condition: Condition;
  rating: number;
  image: string;
  vendorId: string;
  vendorName: string;
  isApproved: boolean; // Product's visibility based on vendor approval
  description: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  isApproved?: boolean; // For vendors
  shopName?: string;
  joinedAt: string;
}

export interface CartItem {
  id: string;
  productId: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  vendorId: string;
}

export interface Order {
  id: string;
  items: CartItem[];
  total: number;
  commission: number; // 10%
  status: OrderStatus;
  date: string;
  // Guest checkout or user fields
  buyerId?: string;
  buyerName: string;
  hostel: string;
  roomNumber: string;
  contactNumber: string;
  paymentMethod: 'MPESA' | 'CASH';
}

export interface WishlistItem {
  productId: string;
}