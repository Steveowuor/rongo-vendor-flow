import { useState, useEffect, useMemo } from 'react';
import { 
  ShoppingCart, 
  Heart, 
  Search, 
  Menu, 
  X, 
  Star, 
  ChevronRight, 
  Filter, 
  LayoutDashboard, 
  LogOut, 
  Plus, 
  Trash2, 
  Clock, 
  Smartphone, 
  DollarSign, 
  User as UserIcon,
  ShieldCheck,
  TrendingUp,
  Package,
  Home as HomeIcon,
  ShoppingBag,
  CreditCard,
  Phone
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast, Toaster } from 'sonner';
import { INITIAL_PRODUCTS } from './data';
import { Product, Category, Condition, User, CartItem, Order, OrderStatus, WishlistItem, UserRole } from './types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator
} from '@/components/ui/dropdown-menu';
import { Separator } from '@/components/ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';

// --- MOCK CONSTANTS ---
const CATEGORIES: Category[] = ['Boutique', 'Food Products', 'Electronics', 'Books', 'Services', 'Clothing', 'Fresh Produce'];

// --- APP COMPONENT ---
export default function App() {
  const [activePage, setActivePage] = useState<'home' | 'products' | 'checkout' | 'vendor' | 'admin' | 'orders' | 'wishlist'>('home');
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('vista_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('vista_products');
    return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
  });
  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('vista_cart');
    return saved ? JSON.parse(saved) : [];
  });
  const [wishlist, setWishlist] = useState<WishlistItem[]>(() => {
    const saved = localStorage.getItem('vista_wishlist');
    return saved ? JSON.parse(saved) : [];
  });
  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem('vista_orders');
    return saved ? JSON.parse(saved) : [];
  });
  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem('vista_users');
    if (saved) return JSON.parse(saved);
    return [
      { id: 'admin1', email: 'admin@vista.ac.ke', name: 'Admin User', role: 'Admin', joinedAt: new Date().toISOString() },
      { id: 'v1', email: 'omondi@vista.ac.ke', name: 'Omondi', role: 'Vendor', shopName: 'Mama Njoroge', isApproved: true, joinedAt: new Date().toISOString() },
      { id: 'b1', email: 'buyer@vista.ac.ke', name: 'Student Buyer', role: 'Buyer', joinedAt: new Date().toISOString() },
    ];
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Persistence
  useEffect(() => localStorage.setItem('vista_user', JSON.stringify(currentUser)), [currentUser]);
  useEffect(() => localStorage.setItem('vista_products', JSON.stringify(products)), [products]);
  useEffect(() => localStorage.setItem('vista_cart', JSON.stringify(cart)), [cart]);
  useEffect(() => localStorage.setItem('vista_wishlist', JSON.stringify(wishlist)), [wishlist]);
  useEffect(() => localStorage.setItem('vista_orders', JSON.stringify(orders)), [orders]);
  useEffect(() => localStorage.setItem('vista_users', JSON.stringify(users)), [users]);

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const cartTotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
  
  const approvedProducts = useMemo(() => {
    return products.filter(p => {
      const vendor = users.find(u => u.id === p.vendorId);
      return vendor?.isApproved || vendor?.role === 'Admin';
    });
  }, [products, users]);

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.productId === product.id);
      if (existing) {
        return prev.map(item => item.productId === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { 
        id: Math.random().toString(36).substr(2, 9), 
        productId: product.id, 
        name: product.name, 
        price: product.price, 
        image: product.image, 
        quantity: 1,
        vendorId: product.vendorId
      }];
    });
    toast.success(`Added ${product.name} to cart`);
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const toggleWishlist = (productId: string) => {
    setWishlist(prev => {
      const exists = prev.find(item => item.productId === productId);
      if (exists) {
        toast.info('Removed from wishlist');
        return prev.filter(item => item.productId !== productId);
      }
      toast.success('Added to wishlist');
      return [...prev, { productId }];
    });
  };

  const logout = () => {
    setCurrentUser(null);
    setActivePage('home');
    toast.info('Logged out successfully');
  };

  const placeOrder = (orderDetails: any) => {
    const newOrder: Order = {
      id: `ORD-${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
      items: [...cart],
      total: cartTotal,
      commission: cartTotal * 0.1,
      status: 'Pending',
      date: new Date().toISOString(),
      buyerId: currentUser?.id,
      buyerName: orderDetails.name || currentUser?.name || 'Guest',
      hostel: orderDetails.hostel,
      roomNumber: orderDetails.roomNumber,
      contactNumber: orderDetails.contactNumber,
      paymentMethod: orderDetails.paymentMethod
    };

    setOrders([newOrder, ...orders]);
    setCart([]);
    setActivePage('home');
    toast.success('Order placed successfully! Delivery arriving soon.');
  };

  const Navbar = () => (
    <nav className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 flex h-16 items-center justify-between gap-4">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => setActivePage('home')}>
          <div className="bg-emerald-600 text-white p-1.5 rounded-lg shadow-lg">
            <ShoppingBag size={24} />
          </div>
          <span className="text-xl font-bold bg-gradient-to-r from-emerald-600 to-orange-600 bg-clip-text text-transparent hidden sm:inline-block">
            VISTA Rongo
          </span>
        </div>

        <div className="flex-1 max-w-md hidden md:flex relative">
          <Input 
            placeholder="Search products, books, food..." 
            className="pl-10 h-10 border-emerald-100 bg-emerald-50/30 focus:bg-white transition-all"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && setActivePage('products')}
          />
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
        </div>

        <div className="flex items-center gap-1 sm:gap-3">
          <Button variant="ghost" size="icon" onClick={() => setActivePage('wishlist')} className="relative text-muted-foreground hover:text-orange-600">
            <Heart size={22} fill={wishlist.length > 0 ? "currentColor" : "none"} className={wishlist.length > 0 ? "text-orange-600" : ""} />
            {wishlist.length > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-orange-600 text-[10px] text-white">
                {wishlist.length}
              </span>
            )}
          </Button>
          
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="ghost" size="icon" className="relative text-muted-foreground hover:text-emerald-600">
                <ShoppingCart size={22} />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-600 text-[10px] text-white">
                    {cartCount}
                  </span>
                )}
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Shopping Cart</DialogTitle>
                <DialogDescription>
                  Review your items before checking out.
                </DialogDescription>
              </DialogHeader>
              <ScrollArea className="h-[300px] pr-4">
                {cart.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-center space-y-2 py-8">
                    <ShoppingCart size={48} className="text-muted-foreground opacity-20" />
                    <p className="text-muted-foreground">Your cart is empty</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {cart.map((item) => (
                      <div key={item.id} className="flex gap-3">
                        <img src={item.image} className="h-16 w-16 rounded-md object-cover border" alt={item.name} />
                        <div className="flex-1">
                          <p className="font-medium text-sm line-clamp-1">{item.name}</p>
                          <p className="text-emerald-600 font-bold text-sm">KSh {item.price.toLocaleString()}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <Button 
                              variant="outline" size="icon" className="h-6 w-6"
                              onClick={() => setCart(prev => prev.map(i => i.id === item.id ? { ...i, quantity: Math.max(1, i.quantity - 1) } : i))}
                            >
                              -
                            </Button>
                            <span className="text-sm">{item.quantity}</span>
                            <Button 
                              variant="outline" size="icon" className="h-6 w-6"
                              onClick={() => setCart(prev => prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i))}
                            >
                              +
                            </Button>
                          </div>
                        </div>
                        <Button variant="ghost" size="icon" className="text-destructive h-8 w-8" onClick={() => removeFromCart(item.id)}>
                          <Trash2 size={16} />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </ScrollArea>
              {cart.length > 0 && (
                <div className="pt-4 border-t space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Total</span>
                    <span className="text-xl font-bold">KSh {cartTotal.toLocaleString()}</span>
                  </div>
                  <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={() => setActivePage('checkout')}>
                    Proceed to Checkout
                  </Button>
                </div>
              )}
            </DialogContent>
          </Dialog>

          {currentUser ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="gap-2 border-emerald-200 bg-emerald-50/50 hover:bg-emerald-50">
                  <UserIcon size={18} />
                  <span className="max-w-[80px] truncate hidden sm:inline-block">{currentUser.name}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {currentUser.role === 'Admin' && (
                  <DropdownMenuItem onClick={() => setActivePage('admin')}>
                    <ShieldCheck className="mr-2 h-4 w-4" /> Admin Dashboard
                  </DropdownMenuItem>
                )}
                {currentUser.role === 'Vendor' && (
                  <DropdownMenuItem onClick={() => setActivePage('vendor')}>
                    <LayoutDashboard className="mr-2 h-4 w-4" /> Vendor Dashboard
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem onClick={() => setActivePage('orders')}>
                  <Package className="mr-2 h-4 w-4" /> My Orders
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={logout} className="text-destructive">
                  <LogOut className="mr-2 h-4 w-4" /> Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button onClick={() => setIsAuthModalOpen(true)} className="bg-emerald-600 hover:bg-emerald-700">
              Sign In
            </Button>
          )}

          <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </Button>
        </div>
      </div>
      
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden border-t bg-background overflow-hidden"
          >
            <div className="container mx-auto px-4 py-4 space-y-4">
              <div className="relative">
                <Input placeholder="Search..." className="pl-10" />
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
              </div>
              <div className="grid grid-cols-2 gap-2">
                {CATEGORIES.map(cat => (
                  <Button 
                    key={cat} variant="outline" size="sm" 
                    className="justify-start text-[12px] h-8"
                    onClick={() => {
                      setActivePage('products');
                      setIsMobileMenuOpen(false);
                    }}
                  >
                    {cat}
                  </Button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );

  const ProductCard = ({ product }: { product: Product }) => (
    <Card className="group overflow-hidden border-emerald-50 hover:border-emerald-200 hover:shadow-xl transition-all duration-300">
      <div className="relative aspect-square overflow-hidden bg-muted">
        <img 
          src={product.image} 
          alt={product.name}
          className="object-cover w-full h-full group-hover:scale-110 transition-transform duration-500"
        />
        <div className="absolute top-2 right-2">
          <Button 
            variant="secondary" size="icon" 
            className="rounded-full bg-white/80 backdrop-blur-sm hover:bg-white text-muted-foreground hover:text-orange-600 shadow-sm"
            onClick={() => toggleWishlist(product.id)}
          >
            <Heart size={18} fill={wishlist.find(w => w.productId === product.id) ? "currentColor" : "none"} className={wishlist.find(w => w.productId === product.id) ? "text-orange-600" : ""} />
          </Button>
        </div>
        <div className="absolute bottom-2 left-2 flex gap-1">
          <Badge className="bg-white/90 text-black border-none text-[10px] backdrop-blur-sm">{product.category}</Badge>
          <Badge className={product.condition === 'New' ? "bg-emerald-600 text-white" : "bg-orange-600 text-white"}>
            {product.condition}
          </Badge>
        </div>
      </div>
      <CardContent className="p-4">
        <div className="flex items-center gap-1 text-orange-500 mb-1">
          {[...Array(5)].map((_, i) => (
            <Star key={i} size={12} fill={i < Math.floor(product.rating) ? "currentColor" : "none"} />
          ))}
          <span className="text-xs text-muted-foreground ml-1">({product.rating})</span>
        </div>
        <h3 className="font-semibold text-sm line-clamp-1 mb-1 group-hover:text-emerald-700 transition-colors">{product.name}</h3>
        <p className="text-xs text-muted-foreground mb-3 flex items-center gap-1">
          <UserIcon size={12} /> {product.vendorName}
        </p>
        <div className="flex items-center justify-between">
          <p className="text-lg font-bold text-emerald-700">KSh {product.price.toLocaleString()}</p>
          <Button 
            size="icon" 
            variant="ghost" 
            className="bg-emerald-50 hover:bg-emerald-600 hover:text-white text-emerald-600 h-9 w-9 rounded-full transition-all"
            onClick={() => addToCart(product)}
          >
            <Plus size={20} />
          </Button>
        </div>
      </CardContent>
    </Card>
  );

  const Home = () => (
    <div className="space-y-12 pb-20">
      <section className="relative h-[400px] md:h-[500px] flex items-center rounded-3xl overflow-hidden mt-6 mx-4">
        <img 
          src="https://storage.googleapis.com/dala-prod-public-storage/generated-images/3c100fcd-fd1f-4ec9-8cb7-cd20ed97fcdf/hero-banner-b46a4b09-1776098255942.webp"
          className="absolute inset-0 w-full h-full object-cover"
          alt="Banner"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-950/80 via-emerald-900/40 to-transparent" />
        <div className="relative container mx-auto px-8 md:px-12 space-y-6">
          <Badge className="bg-orange-500 text-white border-none hover:bg-orange-600 px-3 py-1 text-sm">Rongo University Exclusive</Badge>
          <h1 className="text-4xl md:text-6xl font-extrabold text-white max-w-2xl leading-tight">
            Your Campus Marketplace, <br/> <span className="text-orange-400 italic">Redefined.</span>
          </h1>
          <p className="text-emerald-50 max-w-lg text-lg">
            Buy and sell books, food, electronics, and services. Fast delivery to your hostel or room.
          </p>
          <div className="flex flex-wrap gap-4">
            <Button size="lg" className="bg-emerald-500 hover:bg-emerald-600 text-white h-14 px-8 rounded-full text-lg font-bold shadow-xl" onClick={() => setActivePage('products')}>
              Shop Now <ChevronRight className="ml-2" />
            </Button>
            <Button size="lg" variant="outline" className="bg-white/10 backdrop-blur-md text-white border-white/20 hover:bg-white hover:text-emerald-900 h-14 px-8 rounded-full text-lg font-bold" onClick={() => setIsAuthModalOpen(true)}>
              Become a Vendor
            </Button>
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Filter className="text-emerald-600" /> Categories
          </h2>
        </div>
        <div className="flex overflow-x-auto pb-4 gap-3 no-scrollbar scroll-smooth">
          {CATEGORIES.map(cat => (
            <button 
              key={cat} 
              className="flex-shrink-0 px-6 py-3 rounded-2xl bg-white border border-emerald-50 hover:border-emerald-200 hover:bg-emerald-50 transition-all shadow-sm flex flex-col items-center gap-2 min-w-[120px]"
              onClick={() => setActivePage('products')}
            >
              <div className="h-10 w-10 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-700">
                <ShoppingBag size={20} />
              </div>
              <span className="text-sm font-medium">{cat}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold">Latest Discoveries</h2>
            <p className="text-muted-foreground">New items listed around campus today</p>
          </div>
          <Button variant="ghost" className="text-emerald-600 hover:text-emerald-700" onClick={() => setActivePage('products')}>
            View all <ChevronRight size={18} />
          </Button>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-6">
          {approvedProducts.slice(0, 12).map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <section className="container mx-auto px-4">
        <div className="bg-emerald-900 rounded-3xl p-8 md:p-12 text-white overflow-hidden relative">
          <div className="relative z-10 grid md:grid-cols-3 gap-8">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-full bg-emerald-800 flex items-center justify-center text-emerald-400">
                <Smartphone />
              </div>
              <div>
                <h4 className="font-bold text-lg">M-PESA Integration</h4>
                <p className="text-emerald-200 text-sm">Safe and instant payments</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-full bg-emerald-800 flex items-center justify-center text-emerald-400">
                <HomeIcon />
              </div>
              <div>
                <h4 className="font-bold text-lg">Hostel Delivery</h4>
                <p className="text-emerald-200 text-sm">Straight to your door</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-full bg-emerald-800 flex items-center justify-center text-emerald-400">
                <ShieldCheck />
              </div>
              <div>
                <h4 className="font-bold text-lg">Student Verified</h4>
                <p className="text-emerald-200 text-sm">Trusted by 2,000+ students</p>
              </div>
            </div>
          </div>
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-800 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl opacity-50" />
        </div>
      </section>
    </div>
  );

  const ProductsPage = () => {
    const [selectedCategory, setSelectedCategory] = useState<string>('All');
    const [selectedCondition, setSelectedCondition] = useState<string>('All');
    
    const filtered = approvedProducts.filter(p => {
      const matchCat = selectedCategory === 'All' || p.category === selectedCategory;
      const matchCond = selectedCondition === 'All' || p.condition === selectedCondition;
      const matchSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCat && matchCond && matchSearch;
    });

    return (
      <div className="container mx-auto px-4 py-8 flex flex-col md:flex-row gap-8">
        <aside className="w-full md:w-64 space-y-8">
          <div>
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Filter size={18} /> Categories
            </h3>
            <div className="space-y-2">
              <button 
                className={`w-full text-left px-4 py-2 rounded-lg text-sm transition-colors ${selectedCategory === 'All' ? 'bg-emerald-600 text-white font-bold' : 'hover:bg-emerald-50'}`}
                onClick={() => setSelectedCategory('All')}
              >
                All Products
              </button>
              {CATEGORIES.map(cat => (
                <button 
                  key={cat}
                  className={`w-full text-left px-4 py-2 rounded-lg text-sm transition-colors ${selectedCategory === cat ? 'bg-emerald-600 text-white font-bold' : 'hover:bg-emerald-50'}`}
                  onClick={() => setSelectedCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-lg font-bold mb-4">Condition</h3>
            <div className="flex gap-2">
              <Button 
                variant={selectedCondition === 'All' ? 'default' : 'outline'} size="sm" 
                onClick={() => setSelectedCondition('All')}
                className={selectedCondition === 'All' ? 'bg-emerald-600' : ''}
              >
                All
              </Button>
              <Button 
                variant={selectedCondition === 'New' ? 'default' : 'outline'} size="sm"
                onClick={() => setSelectedCondition('New')}
                className={selectedCondition === 'New' ? 'bg-emerald-600' : ''}
              >
                New
              </Button>
              <Button 
                variant={selectedCondition === 'Used' ? 'default' : 'outline'} size="sm"
                onClick={() => setSelectedCondition('Used')}
                className={selectedCondition === 'Used' ? 'bg-emerald-600' : ''}
              >
                Used
              </Button>
            </div>
          </div>
        </aside>

        <main className="flex-1 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold">{selectedCategory === 'All' ? 'All Products' : selectedCategory}</h2>
            <p className="text-muted-foreground text-sm">{filtered.length} items found</p>
          </div>
          
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
              <Search size={64} className="text-muted-foreground opacity-20" />
              <h3 className="text-xl font-medium">No products found</h3>
              <p className="text-muted-foreground">Try adjusting your filters or search query.</p>
              <Button variant="outline" onClick={() => { setSelectedCategory('All'); setSelectedCondition('All'); setSearchQuery(''); }}>
                Clear All Filters
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filtered.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </main>
      </div>
    );
  };

  const CheckoutPage = () => {
    const [formData, setFormData] = useState({
      name: currentUser?.name || '',
      hostel: '',
      roomNumber: '',
      contactNumber: '',
      paymentMethod: 'MPESA' as 'MPESA' | 'CASH'
    });

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (!formData.hostel || !formData.roomNumber || !formData.contactNumber) {
        toast.error('Please fill in all delivery details');
        return;
      }
      placeOrder(formData);
    };

    return (
      <div className="container mx-auto px-4 py-12 max-w-5xl">
        <h2 className="text-3xl font-bold mb-8">Checkout</h2>
        <div className="grid lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2 space-y-8">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <HomeIcon size={20} className="text-emerald-600" /> Delivery Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Full Name</Label>
                    <Input 
                      placeholder="Your name" 
                      value={formData.name}
                      onChange={e => setFormData({...formData, name: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Contact Phone</Label>
                    <Input 
                      placeholder="07XX XXX XXX" 
                      value={formData.contactNumber}
                      onChange={e => setFormData({...formData, contactNumber: e.target.value})}
                    />
                  </div>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Hostel Name</Label>
                    <Input 
                      placeholder="e.g. Hostels Block A, Mandela, etc." 
                      value={formData.hostel}
                      onChange={e => setFormData({...formData, hostel: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Room Number</Label>
                    <Input 
                      placeholder="e.g. 102, 3B" 
                      value={formData.roomNumber}
                      onChange={e => setFormData({...formData, roomNumber: e.target.value})}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard size={20} className="text-emerald-600" /> Payment Method
                </CardTitle>
              </CardHeader>
              <CardContent>
                <RadioGroup 
                  defaultValue="MPESA" 
                  onValueChange={(val) => setFormData({...formData, paymentMethod: val as 'MPESA' | 'CASH'})}
                  className="grid md:grid-cols-2 gap-4"
                >
                  <Label
                    htmlFor="mpesa"
                    className={`flex flex-col items-center justify-between rounded-xl border-2 p-4 hover:bg-emerald-50 cursor-pointer ${formData.paymentMethod === 'MPESA' ? 'border-emerald-600 bg-emerald-50' : 'border-muted'}`}
                  >
                    <RadioGroupItem value="MPESA" id="mpesa" className="sr-only" />
                    <div className="h-10 w-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 mb-2">
                      <Smartphone size={20} />
                    </div>
                    <span className="font-bold">M-PESA</span>
                    <span className="text-xs text-muted-foreground text-center mt-1">Pay on delivery or via prompt</span>
                  </Label>
                  <Label
                    htmlFor="cash"
                    className={`flex flex-col items-center justify-between rounded-xl border-2 p-4 hover:bg-emerald-50 cursor-pointer ${formData.paymentMethod === 'CASH' ? 'border-emerald-600 bg-emerald-50' : 'border-muted'}`}
                  >
                    <RadioGroupItem value="CASH" id="cash" className="sr-only" />
                    <div className="h-10 w-10 rounded-full bg-orange-100 flex items-center justify-center text-orange-700 mb-2">
                      <DollarSign size={20} />
                    </div>
                    <span className="font-bold">Cash on Delivery</span>
                    <span className="text-xs text-muted-foreground text-center mt-1">Pay the delivery agent in person</span>
                  </Label>
                </RadioGroup>
              </CardContent>
            </Card>
          </div>

          <div>
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <ScrollArea className="h-40">
                  {cart.map(item => (
                    <div key={item.id} className="flex justify-between text-sm mb-2">
                      <span>{item.quantity}x {item.name}</span>
                      <span className="font-medium">KSh {(item.price * item.quantity).toLocaleString()}</span>
                    </div>
                  ))}
                </ScrollArea>
                <Separator />
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>KSh {cartTotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Delivery</span>
                    <span className="text-emerald-600 font-medium">FREE</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between text-lg font-bold pt-2">
                    <span>Total</span>
                    <span>KSh {cartTotal.toLocaleString()}</span>
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Button className="w-full h-12 text-lg bg-emerald-600 hover:bg-emerald-700" onClick={handleSubmit}>
                  Complete Purchase
                </Button>
              </CardFooter>
            </Card>
          </div>
        </div>
      </div>
    );
  };

  const VendorDashboard = () => {
    if (currentUser?.role !== 'Vendor') return <div className="p-20 text-center">Unauthorized</div>;

    const vendorProducts = products.filter(p => p.vendorId === currentUser.id);
    const vendorOrders = orders.filter(o => o.items.some(item => item.vendorId === currentUser.id));
    const totalSales = vendorOrders.reduce((acc, o) => acc + o.total, 0);

    const [isAddProductOpen, setIsAddProductOpen] = useState(false);
    const [newProduct, setNewProduct] = useState<Partial<Product>>({
      name: '',
      price: 0,
      category: 'Boutique',
      condition: 'New',
      description: '',
      image: ''
    });

    const handleAddProduct = () => {
      if (!newProduct.name || !newProduct.price) {
        toast.error('Please fill in required fields');
        return;
      }
      const product: Product = {
        id: Math.random().toString(36).substr(2, 9),
        name: newProduct.name || '',
        price: newProduct.price || 0,
        category: newProduct.category || 'Boutique',
        condition: newProduct.condition || 'New',
        rating: 5,
        image: newProduct.image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=1999&auto=format&fit=crop',
        vendorId: currentUser.id,
        vendorName: currentUser.shopName || currentUser.name,
        isApproved: false,
        description: newProduct.description || ''
      };
      setProducts([product, ...products]);
      toast.success('Product submitted for approval!');
      setIsAddProductOpen(false);
      setNewProduct({ name: '', price: 0, category: 'Boutique', condition: 'New', description: '', image: '' });
    };

    return (
      <div className="container mx-auto px-4 py-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold">Vendor Dashboard</h2>
            <p className="text-muted-foreground">Manage your shop, {currentUser.shopName}</p>
          </div>
          
          <Dialog open={isAddProductOpen} onOpenChange={setIsAddProductOpen}>
            <DialogTrigger asChild>
              <Button className="bg-emerald-600">
                <Plus className="mr-2 h-4 w-4" /> Add New Product
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>List a New Product</DialogTitle>
                <DialogDescription>
                  Fill in the details below. All new products require admin approval.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Product Name*</Label>
                    <Input placeholder="e.g. Calculus Textbook" value={newProduct.name} onChange={e => setNewProduct({...newProduct, name: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <Label>Price (KSh)*</Label>
                    <Input type="number" placeholder="0" value={newProduct.price} onChange={e => setNewProduct({...newProduct, price: Number(e.target.value)})} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Category</Label>
                    <Select onValueChange={(val) => setNewProduct({...newProduct, category: val as Category})}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {CATEGORIES.map(cat => <SelectItem key={cat} value={cat}>{cat}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Condition</Label>
                    <Select onValueChange={(val) => setNewProduct({...newProduct, condition: val as Condition})}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select condition" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="New">New</SelectItem>
                        <SelectItem value="Used">Used</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Image URL</Label>
                  <Input placeholder="https://..." value={newProduct.image} onChange={e => setNewProduct({...newProduct, image: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label>Description</Label>
                  <Textarea placeholder="Describe your product..." value={newProduct.description} onChange={e => setNewProduct({...newProduct, description: e.target.value})} />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsAddProductOpen(false)}>Cancel</Button>
                <Button className="bg-emerald-600" onClick={handleAddProduct}>Submit for Approval</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {!currentUser.isApproved && (
          <div className="bg-orange-50 border-2 border-orange-200 rounded-2xl p-6 flex items-start gap-4 animate-pulse">
            <div className="h-12 w-12 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 flex-shrink-0">
              <Clock size={24} />
            </div>
            <div>
              <h4 className="font-bold text-orange-800 text-lg">Verification Pending</h4>
              <p className="text-orange-700">
                Your vendor account is currently under review by the Rongo Uni Admin. 
                Your products will not be visible to students until you are approved.
              </p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="bg-emerald-50 border-emerald-100">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-emerald-800 uppercase tracking-wider">Total Sales</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-emerald-950">KSh {totalSales.toLocaleString()}</div>
              <p className="text-xs text-emerald-600 mt-1 flex items-center gap-1">
                <TrendingUp size={12} /> +12.5% this month
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Active Products</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{vendorProducts.length}</div>
              <p className="text-xs text-muted-foreground mt-1">{vendorProducts.filter(p => p.isApproved).length} approved</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Total Orders</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{vendorOrders.length}</div>
              <p className="text-xs text-muted-foreground mt-1">{vendorOrders.filter(o => o.status === 'Pending').length} pending</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Avg Rating</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">4.8</div>
              <div className="flex gap-0.5 mt-1">
                {[...Array(5)].map((_, i) => <Star key={i} size={12} fill="#eab308" className="text-yellow-500" />)}
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="products">
          <TabsList className="bg-muted/50 p-1">
            <TabsTrigger value="products">My Products</TabsTrigger>
            <TabsTrigger value="orders">Shop Orders</TabsTrigger>
          </TabsList>
          <TabsContent value="products" className="mt-6">
            <Card>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="text-xs text-muted-foreground uppercase bg-muted/50">
                      <tr>
                        <th className="px-6 py-4">Product</th>
                        <th className="px-6 py-4">Category</th>
                        <th className="px-6 py-4">Price</th>
                        <th className="px-6 py-4">Status</th>
                        <th className="px-6 py-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {vendorProducts.map(p => (
                        <tr key={p.id} className="hover:bg-muted/30 transition-colors">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <img src={p.image} className="h-10 w-10 rounded-md object-cover border" alt={p.name} />
                              <span className="font-medium">{p.name}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4">{p.category}</td>
                          <td className="px-6 py-4">KSh {p.price.toLocaleString()}</td>
                          <td className="px-6 py-4">
                            <Badge variant={p.isApproved ? "default" : "outline"} className={p.isApproved ? "bg-emerald-600" : "bg-orange-50 text-orange-700 border-orange-200"}>
                              {p.isApproved ? "Published" : "Under Review"}
                            </Badge>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <Button variant="ghost" size="sm">Edit</Button>
                            <Button variant="ghost" size="sm" className="text-destructive">Delete</Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="orders" className="mt-6">
            <Card>
              <CardContent className="p-8 text-center space-y-4">
                <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mx-auto text-muted-foreground">
                  <Package size={32} />
                </div>
                <h3 className="text-xl font-bold">No orders yet</h3>
                <p className="text-muted-foreground max-w-xs mx-auto">When students purchase your products, they will appear here for processing.</p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    );
  };

  const AdminDashboard = () => {
    if (currentUser?.role !== 'Admin') return <div className="p-20 text-center">Unauthorized</div>;

    const totalRevenue = orders.reduce((acc, o) => acc + o.total, 0);
    const totalCommission = orders.reduce((acc, o) => acc + o.commission, 0);
    const pendingVendors = users.filter(u => u.role === 'Vendor' && !u.isApproved);
    const pendingProducts = products.filter(p => !p.isApproved);

    const approveVendor = (id: string) => {
      setUsers(prev => prev.map(u => u.id === id ? { ...u, isApproved: true } : u));
      toast.success('Vendor approved successfully');
    };

    const rejectVendor = (id: string) => {
      setUsers(prev => prev.filter(u => u.id !== id));
      toast.info('Vendor application rejected');
    };

    const approveProduct = (id: string) => {
      setProducts(prev => prev.map(p => p.id === id ? { ...p, isApproved: true } : p));
      toast.success('Product approved and listed!');
    };

    const updateOrderStatus = (orderId: string, newStatus: OrderStatus) => {
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
      toast.success(`Order ${orderId} marked as ${newStatus}`);
    };

    return (
      <div className="container mx-auto px-4 py-8 space-y-12">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold">Admin Headquarters</h2>
            <p className="text-muted-foreground">System-wide monitoring and approvals</p>
          </div>
          <Badge className="h-8 px-4 bg-emerald-900">VISTA Master Admin</Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
          <Card className="bg-emerald-950 text-white">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-emerald-400 uppercase tracking-wider">Total GMV</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">KSh {totalRevenue.toLocaleString()}</div>
              <p className="text-xs text-emerald-400 mt-1">Gross Merchandise Volume</p>
            </CardContent>
          </Card>
          <Card className="bg-orange-600 text-white border-none">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-orange-100 uppercase tracking-wider">Commission (10%)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">KSh {totalCommission.toLocaleString()}</div>
              <p className="text-xs text-orange-100 mt-1">Platform Revenue</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Total Orders</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{orders.length}</div>
              <p className="text-xs text-muted-foreground mt-1">Successful transactions</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Active Users</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{users.length}</div>
              <p className="text-xs text-muted-foreground mt-1">{users.filter(u => u.role === 'Vendor').length} vendors</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="approvals">
          <TabsList>
            <TabsTrigger value="approvals">Approvals</TabsTrigger>
            <TabsTrigger value="orders">All Orders</TabsTrigger>
          </TabsList>

          <TabsContent value="approvals" className="mt-6">
            <div className="grid lg:grid-cols-2 gap-8">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>Vendor Approvals</span>
                    <Badge variant="secondary">{pendingVendors.length} Pending</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  {pendingVendors.length === 0 ? (
                    <div className="p-8 text-center text-muted-foreground">No pending vendor applications</div>
                  ) : (
                    <div className="divide-y">
                      {pendingVendors.map(vendor => (
                        <div key={vendor.id} className="p-4 flex items-center justify-between">
                          <div>
                            <p className="font-bold">{vendor.name}</p>
                            <p className="text-xs text-muted-foreground">{vendor.email}</p>
                            <Badge variant="outline" className="mt-1">{vendor.shopName}</Badge>
                          </div>
                          <div className="flex gap-2">
                            <Button size="sm" variant="outline" className="text-destructive border-destructive/20 hover:bg-destructive/10" onClick={() => rejectVendor(vendor.id)}>Reject</Button>
                            <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => approveVendor(vendor.id)}>Approve</Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>Product Approvals</span>
                    <Badge variant="secondary">{pendingProducts.length} Pending</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  {pendingProducts.length === 0 ? (
                    <div className="p-8 text-center text-muted-foreground">No pending product listings</div>
                  ) : (
                    <div className="divide-y">
                      {pendingProducts.map(p => (
                        <div key={p.id} className="p-4 flex items-center justify-between">
                          <div className="flex gap-3">
                            <img src={p.image} className="h-12 w-12 rounded object-cover border" alt={p.name} />
                            <div>
                              <p className="font-bold">{p.name}</p>
                              <p className="text-xs text-muted-foreground">By {p.vendorName} • KSh {p.price.toLocaleString()}</p>
                            </div>
                          </div>
                          <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => approveProduct(p.id)}>Approve</Button>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="orders" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>System Orders</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="text-xs text-muted-foreground uppercase bg-muted/50">
                      <tr>
                        <th className="px-6 py-4">Order ID</th>
                        <th className="px-6 py-4">Buyer</th>
                        <th className="px-6 py-4">Location</th>
                        <th className="px-6 py-4">Total</th>
                        <th className="px-6 py-4">Status</th>
                        <th className="px-6 py-4 text-right">Update</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {orders.map(order => (
                        <tr key={order.id} className="hover:bg-muted/30 transition-colors">
                          <td className="px-6 py-4 font-mono font-bold">{order.id}</td>
                          <td className="px-6 py-4">
                            <p className="font-medium">{order.buyerName}</p>
                            <p className="text-xs text-muted-foreground">{order.contactNumber}</p>
                          </td>
                          <td className="px-6 py-4">
                            <p>{order.hostel}</p>
                            <p className="text-xs text-muted-foreground">Room {order.roomNumber}</p>
                          </td>
                          <td className="px-6 py-4 font-bold text-emerald-700">KSh {order.total.toLocaleString()}</td>
                          <td className="px-6 py-4">
                            <Badge className={
                              order.status === 'Delivered' ? "bg-emerald-600" : 
                              order.status === 'Pending' ? "bg-orange-500" : "bg-blue-600"
                            }>
                              {order.status}
                            </Badge>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <Select 
                              defaultValue={order.status} 
                              onValueChange={(val) => updateOrderStatus(order.id, val as OrderStatus)}
                            >
                              <SelectTrigger className="w-[130px] h-8 text-xs">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="Pending">Pending</SelectItem>
                                <SelectItem value="Paid">Paid</SelectItem>
                                <SelectItem value="Processing">Processing</SelectItem>
                                <SelectItem value="Delivered">Delivered</SelectItem>
                              </SelectContent>
                            </Select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    );
  };

  const OrdersPage = () => {
    const myOrders = orders.filter(o => o.buyerId === currentUser?.id || (!currentUser && o.buyerName === 'Guest'));
    
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl space-y-8">
        <h2 className="text-3xl font-bold">My Orders</h2>
        {myOrders.length === 0 ? (
          <div className="py-20 text-center space-y-4">
            <Package size={64} className="text-muted-foreground opacity-20 mx-auto" />
            <h3 className="text-xl font-medium">No orders yet</h3>
            <Button onClick={() => setActivePage('products')}>Start Shopping</Button>
          </div>
        ) : (
          <div className="space-y-6">
            {myOrders.map(order => (
              <Card key={order.id} className="overflow-hidden">
                <div className="bg-muted/30 p-4 flex flex-wrap justify-between items-center gap-4 border-b">
                  <div className="flex gap-6">
                    <div>
                      <p className="text-[10px] uppercase text-muted-foreground font-bold tracking-wider">Order Placed</p>
                      <p className="text-sm font-medium">{new Date(order.date).toLocaleDateString()}</p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase text-muted-foreground font-bold tracking-wider">Total</p>
                      <p className="text-sm font-medium">KSh {order.total.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase text-muted-foreground font-bold tracking-wider">Ship To</p>
                      <p className="text-sm font-medium">{order.hostel}, {order.roomNumber}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-muted-foreground">ID: {order.id}</span>
                    <Badge className={
                      order.status === 'Delivered' ? "bg-emerald-600" : 
                      order.status === 'Pending' ? "bg-orange-500" : "bg-blue-600"
                    }>
                      {order.status}
                    </Badge>
                  </div>
                </div>
                <CardContent className="p-6">
                  <div className="space-y-4">
                    {order.items.map(item => (
                      <div key={item.id} className="flex gap-4">
                        <img src={item.image} className="h-16 w-16 rounded-md object-cover border" alt={item.name} />
                        <div className="flex-1">
                          <p className="font-bold text-sm">{item.name}</p>
                          <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                          <p className="text-emerald-600 font-bold mt-1">KSh {item.price.toLocaleString()}</p>
                        </div>
                        <Button variant="outline" size="sm">Track Item</Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    );
  };

  const WishlistPage = () => {
    const wishlistProducts = products.filter(p => wishlist.some(w => w.productId === p.id));
    
    return (
      <div className="container mx-auto px-4 py-8 space-y-8">
        <h2 className="text-3xl font-bold flex items-center gap-2">
          <Heart className="text-orange-600" fill="currentColor" /> My Wishlist
        </h2>
        {wishlistProducts.length === 0 ? (
          <div className="py-20 text-center space-y-4 border-2 border-dashed rounded-3xl">
            <Heart size={64} className="text-muted-foreground opacity-10 mx-auto" />
            <h3 className="text-xl font-medium text-muted-foreground">Your wishlist is empty</h3>
            <Button variant="outline" onClick={() => setActivePage('products')}>Explore Marketplace</Button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {wishlistProducts.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    );
  };

  const AuthModal = () => {
    const [mode, setMode] = useState<'login' | 'register'>('login');
    const [role, setRole] = useState<UserRole>('Buyer');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [shopName, setShopName] = useState('');

    const handleAuth = (e: React.FormEvent) => {
      e.preventDefault();
      if (mode === 'login') {
        const user = users.find(u => u.email === email);
        if (user) {
          setCurrentUser(user);
          setIsAuthModalOpen(false);
          toast.success(`Welcome back, ${user.name}!`);
        } else {
          toast.error('Invalid email or password');
        }
      } else {
        const newUser: User = {
          id: Math.random().toString(36).substr(2, 9),
          email,
          name,
          role,
          shopName: role === 'Vendor' ? shopName : undefined,
          isApproved: role === 'Vendor' ? false : true,
          joinedAt: new Date().toISOString()
        };
        setUsers([...users, newUser]);
        setCurrentUser(newUser);
        setIsAuthModalOpen(false);
        toast.success(role === 'Vendor' ? 'Vendor account created! Pending approval.' : 'Account created successfully!');
      }
    };

    return (
      <Dialog open={isAuthModalOpen} onOpenChange={setIsAuthModalOpen}>
        <DialogContent className="sm:max-w-[400px] p-0 overflow-hidden border-none">
          <div className="bg-emerald-600 p-8 text-white text-center">
            <ShoppingBag size={48} className="mx-auto mb-4" />
            <h2 className="text-2xl font-bold">VISTA Rongo</h2>
            <p className="text-emerald-100 text-sm mt-1">The university student marketplace</p>
          </div>
          <div className="p-6">
            <Tabs defaultValue="login" onValueChange={(val) => setMode(val as any)}>
              <TabsList className="grid w-full grid-cols-2 mb-6">
                <TabsTrigger value="login">Login</TabsTrigger>
                <TabsTrigger value="register">Register</TabsTrigger>
              </TabsList>
              <form onSubmit={handleAuth} className="space-y-4">
                {mode === 'register' && (
                  <>
                    <div className="space-y-1">
                      <Label>Full Name</Label>
                      <Input placeholder="John Doe" required value={name} onChange={e => setName(e.target.value)} />
                    </div>
                    <div className="space-y-1">
                      <Label>I want to...</Label>
                      <RadioGroup defaultValue="Buyer" onValueChange={(val) => setRole(val as UserRole)} className="flex gap-4 mt-1">
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="Buyer" id="r1" />
                          <Label htmlFor="r1">Buy</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="Vendor" id="r2" />
                          <Label htmlFor="r2">Sell</Label>
                        </div>
                      </RadioGroup>
                    </div>
                    {role === 'Vendor' && (
                      <div className="space-y-1">
                        <Label>Shop Name</Label>
                        <Input placeholder="Campus Electronics" required value={shopName} onChange={e => setShopName(e.target.value)} />
                      </div>
                    )}
                  </>
                )}
                <div className="space-y-1">
                  <Label>Email</Label>
                  <Input type="email" placeholder="student@vista.ac.ke" required value={email} onChange={e => setEmail(e.target.value)} />
                </div>
                <div className="space-y-1">
                  <Label>Password</Label>
                  <Input type="password" placeholder="••••••••" required value={password} onChange={e => setPassword(e.target.value)} />
                </div>
                <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 mt-2">
                  {mode === 'login' ? 'Sign In' : 'Create Account'}
                </Button>
              </form>
            </Tabs>
          </div>
        </DialogContent>
      </Dialog>
    );
  };

  return (
    <div className="min-h-screen bg-[#FDFDFD] flex flex-col font-sans text-slate-900">
      <Toaster position="top-center" richColors />
      <Navbar />
      
      <main className="flex-grow">
        <AnimatePresence mode="wait">
          <motion.div
            key={activePage}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {activePage === 'home' && <Home />}
            {activePage === 'products' && <ProductsPage />}
            {activePage === 'checkout' && <CheckoutPage />}
            {activePage === 'vendor' && <VendorDashboard />}
            {activePage === 'admin' && <AdminDashboard />}
            {activePage === 'orders' && <OrdersPage />}
            {activePage === 'wishlist' && <WishlistPage />}
          </motion.div>
        </AnimatePresence>
      </main>

      <footer className="bg-white border-t py-12">
        <div className="container mx-auto px-4 grid md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="bg-emerald-600 text-white p-1 rounded-md">
                <ShoppingBag size={20} />
              </div>
              <span className="text-lg font-bold">VISTA Rongo</span>
            </div>
            <p className="text-sm text-muted-foreground">
              The premier marketplace for Rongo University students. Built by students, for students.
            </p>
          </div>
          <div>
            <h4 className="font-bold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="hover:text-emerald-600 cursor-pointer" onClick={() => setActivePage('home')}>Home</li>
              <li className="hover:text-emerald-600 cursor-pointer" onClick={() => setActivePage('products')}>Shop All</li>
              <li className="hover:text-emerald-600 cursor-pointer">About Us</li>
              <li className="hover:text-emerald-600 cursor-pointer">Support</li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold mb-4">Account</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="hover:text-emerald-600 cursor-pointer" onClick={() => setIsAuthModalOpen(true)}>Login</li>
              <li className="hover:text-emerald-600 cursor-pointer" onClick={() => setIsAuthModalOpen(true)}>Register as Vendor</li>
              <li className="hover:text-emerald-600 cursor-pointer" onClick={() => setActivePage('orders')}>My Orders</li>
              <li className="hover:text-emerald-600 cursor-pointer" onClick={() => setActivePage('wishlist')}>Wishlist</li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold mb-4">Contact</h4>
            <p className="text-sm text-muted-foreground mb-4">Have questions? Reach out to us.</p>
            <div className="flex items-center gap-2 text-emerald-600 font-bold">
              <Phone size={18} /> +254 7XX XXX XXX
            </div>
          </div>
        </div>
        <div className="container mx-auto px-4 mt-12 pt-8 border-t text-center text-xs text-muted-foreground">
          © 2024 VISTA - Rongo Uni Marketplace. All rights reserved.
        </div>
      </footer>

      <AuthModal />
    </div>
  );
}