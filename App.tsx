
import React, { useState, useEffect, createContext, useContext, useMemo } from 'react';
import { HashRouter, Routes, Route, Link, useNavigate, useLocation, useParams } from 'react-router-dom';
import { 
  ShoppingBag, 
  Search, 
  User as UserIcon, 
  Heart, 
  Menu, 
  X, 
  ChevronRight, 
  Star, 
  Plus, 
  Minus, 
  Trash2, 
  ArrowLeft,
  Settings,
  LayoutDashboard,
  Box,
  Truck,
  Users,
  TrendingUp,
  MessageSquare,
  LogOut,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area,
  BarChart, Bar, Cell
} from 'recharts';
import { INITIAL_PRODUCTS, CATEGORIES, MOCK_USER } from './constants';
import { Product, CartItem, User, Role, Order } from './types';
import { getShoppingAdvice } from './geminiService';

// --- Contexts ---
interface AppContextType {
  products: Product[];
  cart: CartItem[];
  wishlist: string[];
  user: User | null;
  orders: Order[];
  addToCart: (product: Product) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, delta: number) => void;
  toggleWishlist: (productId: string) => void;
  clearCart: () => void;
  placeOrder: (address: string) => void;
  login: () => void;
  logout: () => void;
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error("useAppContext must be used within AppProvider");
  return context;
};

// --- Helper Components ---
const SectionTitle = ({ title, subtitle }: { title: string, subtitle?: string }) => (
  <div className="mb-10 text-center">
    <h2 className="text-3xl font-extrabold serif text-gray-900 tracking-tight">{title}</h2>
    {subtitle && <p className="mt-3 text-gray-500 max-w-2xl mx-auto">{subtitle}</p>}
  </div>
);

const Navbar = () => {
  const { cart, wishlist, user, logout } = useAppContext();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();
  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <nav className="sticky top-0 z-50 glass border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          <div className="flex items-center gap-8">
            <Link to="/" className="text-2xl font-black tracking-tighter text-gray-900 serif">URBAN MART.</Link>
            <div className="hidden md:flex items-center space-x-8">
              <Link to="/" className={`text-sm font-medium hover:text-indigo-600 transition ${location.pathname === '/' ? 'text-indigo-600' : 'text-gray-600'}`}>Home</Link>
              <Link to="/shop" className={`text-sm font-medium hover:text-indigo-600 transition ${location.pathname === '/shop' ? 'text-indigo-600' : 'text-gray-600'}`}>Shop</Link>
              {user?.role === Role.ADMIN && (
                <Link to="/admin" className="text-sm font-medium text-amber-600 hover:text-amber-700 transition flex items-center gap-1">
                  <LayoutDashboard size={14} /> Admin
                </Link>
              )}
            </div>
          </div>

          <div className="flex items-center gap-5">
            <div className="hidden sm:flex items-center relative">
              <input 
                type="text" 
                placeholder="Search premium goods..." 
                className="bg-gray-100/50 border-transparent focus:bg-white focus:ring-2 focus:ring-indigo-500/20 rounded-full py-2 pl-4 pr-10 text-sm transition-all w-48 lg:w-64"
              />
              <Search className="absolute right-3 top-2.5 text-gray-400" size={16} />
            </div>
            
            <Link to="/profile" className="text-gray-600 hover:text-indigo-600 transition">
              <UserIcon size={20} />
            </Link>
            
            <Link to="/wishlist" className="text-gray-600 hover:text-indigo-600 transition relative">
              <Heart size={20} />
              {wishlist.length > 0 && <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">{wishlist.length}</span>}
            </Link>

            <Link to="/cart" className="text-gray-600 hover:text-indigo-600 transition relative">
              <ShoppingBag size={20} />
              {cartCount > 0 && <span className="absolute -top-1 -right-1 bg-indigo-600 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">{cartCount}</span>}
            </Link>

            <button className="md:hidden text-gray-600" onClick={() => setIsMenuOpen(!isMenuOpen)}>
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden glass border-t border-gray-100 p-4 space-y-4 animate-fade-in-up">
          <Link to="/" className="block text-lg font-medium" onClick={() => setIsMenuOpen(false)}>Home</Link>
          <Link to="/shop" className="block text-lg font-medium" onClick={() => setIsMenuOpen(false)}>Shop</Link>
          <Link to="/cart" className="block text-lg font-medium" onClick={() => setIsMenuOpen(false)}>Cart ({cartCount})</Link>
          <Link to="/profile" className="block text-lg font-medium" onClick={() => setIsMenuOpen(false)}>Profile</Link>
          {user?.role === Role.ADMIN && <Link to="/admin" className="block text-lg font-medium text-amber-600" onClick={() => setIsMenuOpen(false)}>Admin Panel</Link>}
        </div>
      )}
    </nav>
  );
};

// Using React.FC to handle the reserved 'key' prop in TypeScript
const ProductCard: React.FC<{ product: Product }> = ({ product }) => {
  const { addToCart, toggleWishlist, wishlist } = useAppContext();
  const isWishlisted = wishlist.includes(product.id);

  return (
    <div className="group relative bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100">
      <div className="aspect-square overflow-hidden relative">
        <img 
          src={product.image} 
          alt={product.name} 
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" 
        />
        <div className="absolute top-4 left-4 flex flex-col gap-2">
          {product.isNew && <span className="bg-indigo-600 text-white text-[10px] px-2.5 py-1 rounded-full font-bold uppercase tracking-wider">New</span>}
          {product.discount && <span className="bg-rose-500 text-white text-[10px] px-2.5 py-1 rounded-full font-bold uppercase tracking-wider">-{product.discount}%</span>}
        </div>
        <button 
          onClick={(e) => { e.preventDefault(); toggleWishlist(product.id); }}
          className={`absolute top-4 right-4 p-2 rounded-full shadow-md transition-colors ${isWishlisted ? 'bg-rose-500 text-white' : 'bg-white/80 text-gray-600 hover:bg-white'}`}
        >
          <Heart size={18} fill={isWishlisted ? 'currentColor' : 'none'} />
        </button>
        <div className="absolute bottom-4 left-4 right-4 translate-y-12 group-hover:translate-y-0 transition-transform duration-300">
          <button 
            onClick={() => addToCart(product)}
            className="w-full bg-gray-900 text-white py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 hover:bg-indigo-600 transition-colors shadow-lg shadow-gray-900/10"
          >
            <Plus size={16} /> Add to Bag
          </button>
        </div>
      </div>
      <Link to={`/product/${product.id}`} className="block p-5">
        <p className="text-xs text-indigo-600 font-bold uppercase tracking-widest mb-1">{product.category}</p>
        <h3 className="text-gray-900 font-semibold group-hover:text-indigo-600 transition-colors line-clamp-1">{product.name}</h3>
        <div className="mt-2 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-lg font-bold text-gray-900">${product.price.toFixed(2)}</span>
            {product.discount && <span className="text-sm text-gray-400 line-through">${(product.price * (1 + product.discount/100)).toFixed(2)}</span>}
          </div>
          <div className="flex items-center gap-1">
            <Star size={14} className="fill-amber-400 text-amber-400" />
            <span className="text-xs font-bold text-gray-500">{product.rating}</span>
          </div>
        </div>
      </Link>
    </div>
  );
};

// --- Pages ---

const HomePage = () => {
  const { products } = useAppContext();
  const featured = useMemo(() => products.slice(0, 4), [products]);

  return (
    <div className="space-y-20 pb-20">
      {/* Hero Section */}
      <section className="relative h-[80vh] overflow-hidden bg-gray-50">
        <div className="absolute inset-0">
          <img src="https://picsum.photos/seed/lux/1920/1080" className="w-full h-full object-cover opacity-80" alt="Hero" />
          <div className="absolute inset-0 bg-gradient-to-r from-white/90 via-white/40 to-transparent"></div>
        </div>
        <div className="relative max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex flex-col justify-center">
          <div className="max-w-2xl animate-fade-in-up">
            <span className="inline-block px-4 py-1.5 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold uppercase tracking-widest mb-6">Premium Collection 2026</span>
            <h1 className="text-6xl md:text-8xl font-black serif leading-[0.9] text-gray-900 mb-8">
              Urban Style <br />
              <span className="text-indigo-600 italic">Redefined.</span>
            </h1>
            <p className="text-xl text-gray-600 mb-10 leading-relaxed font-light">
              Discover a curated selection of minimalist essentials designed for the modern lifestyle. Quality that lasts, style that transcends.
            </p>
            <div className="flex items-center gap-4">
              <Link to="/shop" className="bg-gray-900 text-white px-10 py-4 rounded-2xl font-bold hover:bg-indigo-600 transition shadow-xl shadow-gray-900/20">Shop the Collection</Link>
              <Link to="/shop" className="bg-white/50 backdrop-blur-md border border-white/50 px-10 py-4 rounded-2xl font-bold hover:bg-white transition">View Lookbook</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionTitle title="Shop by Category" subtitle="Browse our expertly curated departments for every need." />
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
          {CATEGORIES.map(cat => (
            <Link key={cat.id} to={`/shop?category=${cat.id}`} className="group block relative rounded-2xl overflow-hidden aspect-[4/5] bg-gray-200">
              <img src={cat.image} alt={cat.name} className="w-full h-full object-cover group-hover:scale-110 transition duration-500 opacity-90 group-hover:opacity-100" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex flex-col justify-end p-6">
                <h4 className="text-white font-bold text-lg">{cat.name}</h4>
                <div className="w-0 group-hover:w-full h-1 bg-white transition-all duration-300 mt-2"></div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-10">
          <div>
            <h2 className="text-3xl font-extrabold serif text-gray-900 tracking-tight">New Arrivals</h2>
            <p className="text-gray-500 mt-2">Stay ahead with our latest premium releases.</p>
          </div>
          <Link to="/shop" className="group flex items-center gap-2 text-indigo-600 font-bold hover:text-indigo-700 transition">
            See All <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {featured.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Banner Section */}
      <section className="bg-indigo-600 text-white overflow-hidden rounded-3xl mx-4 sm:mx-8 lg:mx-20">
        <div className="max-w-7xl mx-auto px-8 py-20 flex flex-col md:flex-row items-center gap-12">
          <div className="flex-1 space-y-8 text-center md:text-left">
            <h2 className="text-4xl md:text-6xl font-black serif">Sustainability Meets Luxury</h2>
            <p className="text-indigo-100 text-lg font-light leading-relaxed">
              We believe in conscious consumption. Every piece at Urban Mart is sourced from ethically-vetted manufacturers who prioritize the planet as much as the product.
            </p>
            <div className="flex flex-wrap gap-4 justify-center md:justify-start">
              <div className="flex items-center gap-2 bg-indigo-500/30 px-4 py-2 rounded-full border border-indigo-400/30">
                <CheckCircle2 size={18} /> <span className="text-sm font-semibold">100% Organic</span>
              </div>
              <div className="flex items-center gap-2 bg-indigo-500/30 px-4 py-2 rounded-full border border-indigo-400/30">
                <CheckCircle2 size={18} /> <span className="text-sm font-semibold">Carbon Neutral</span>
              </div>
              <div className="flex items-center gap-2 bg-indigo-500/30 px-4 py-2 rounded-full border border-indigo-400/30">
                <CheckCircle2 size={18} /> <span className="text-sm font-semibold">Fair Wages</span>
              </div>
            </div>
            <button className="bg-white text-indigo-600 px-10 py-4 rounded-2xl font-bold hover:bg-indigo-50 transition shadow-xl shadow-indigo-900/10">Learn More About Our Mission</button>
          </div>
          <div className="flex-1 relative">
            <div className="absolute inset-0 bg-white/10 rounded-3xl blur-3xl scale-125"></div>
            <img src="https://picsum.photos/seed/nature/800/800" className="relative w-full aspect-square object-cover rounded-3xl rotate-3 hover:rotate-0 transition duration-500 shadow-2xl" alt="Nature" />
          </div>
        </div>
      </section>
    </div>
  );
};

const ShopPage = () => {
  const { products } = useAppContext();
  const [activeCategory, setActiveCategory] = useState('all');
  const [sortOrder, setSortOrder] = useState<'default' | 'price-low' | 'price-high' | 'rating'>('default');

  const filteredProducts = useMemo(() => {
    let result = [...products];
    if (activeCategory !== 'all') {
      result = result.filter(p => p.category.toLowerCase() === activeCategory.toLowerCase());
    }
    if (sortOrder === 'price-low') result.sort((a, b) => a.price - b.price);
    if (sortOrder === 'price-high') result.sort((a, b) => b.price - a.price);
    if (sortOrder === 'rating') result.sort((a, b) => b.rating - a.rating);
    return result;
  }, [products, activeCategory, sortOrder]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col md:flex-row gap-12">
        {/* Sidebar Filters */}
        <aside className="w-full md:w-64 shrink-0 space-y-10">
          <div>
            <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
              <Menu size={18} /> Categories
            </h3>
            <div className="space-y-2">
              {CATEGORIES.map(cat => (
                <button 
                  key={cat.id} 
                  onClick={() => setActiveCategory(cat.id)}
                  className={`w-full text-left px-4 py-3 rounded-xl transition ${activeCategory === cat.id ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' : 'text-gray-600 hover:bg-gray-100'}`}
                >
                  <span className="text-sm font-semibold">{cat.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-lg font-bold mb-6">Price Range</h3>
            <input type="range" className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600" />
            <div className="flex justify-between mt-4 text-xs font-bold text-gray-400">
              <span>$0</span>
              <span>$1000+</span>
            </div>
          </div>
        </aside>

        {/* Product Grid */}
        <main className="flex-1">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
            <div>
              <h1 className="text-4xl font-black serif">All Products</h1>
              <p className="text-gray-500 mt-1">Showing {filteredProducts.length} results</p>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-400 font-medium">Sort by:</span>
              <select 
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value as any)}
                className="bg-white border-gray-100 rounded-xl px-4 py-2 text-sm font-semibold focus:ring-indigo-500 focus:border-indigo-500 shadow-sm"
              >
                <option value="default">Newest</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="rating">Top Rated</option>
              </select>
            </div>
          </div>

          {filteredProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredProducts.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-3xl p-20 text-center border border-dashed border-gray-200">
              <ShoppingBag className="mx-auto text-gray-200 mb-6" size={64} />
              <h3 className="text-2xl font-bold text-gray-900">No items found</h3>
              <p className="text-gray-500 mt-2">Try adjusting your filters or category.</p>
              <button onClick={() => setActiveCategory('all')} className="mt-8 bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-indigo-600/20">View All Products</button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

const ProductDetailsPage = () => {
  const { id } = useParams();
  const { products, addToCart, toggleWishlist, wishlist } = useAppContext();
  const navigate = useNavigate();
  const product = products.find(p => p.id === id);
  const [qty, setQty] = useState(1);

  if (!product) return (
    <div className="py-20 text-center">
      <h2 className="text-2xl font-bold">Product not found.</h2>
      <button onClick={() => navigate('/shop')} className="mt-4 text-indigo-600 font-bold underline">Go back to shop</button>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-500 hover:text-indigo-600 font-semibold mb-10 transition">
        <ArrowLeft size={20} /> Back to Results
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
        <div className="space-y-6">
          <div className="rounded-3xl overflow-hidden bg-white shadow-xl aspect-square">
            <img src={product.image} className="w-full h-full object-cover" alt={product.name} />
          </div>
          <div className="grid grid-cols-4 gap-4">
            {[1,2,3,4].map(i => (
              <div key={i} className="aspect-square rounded-2xl overflow-hidden bg-gray-100 cursor-pointer hover:ring-2 hover:ring-indigo-600 transition">
                <img src={`https://picsum.photos/seed/${product.id}-${i}/400/400`} className="w-full h-full object-cover opacity-80" />
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col justify-center">
          <div className="flex items-center gap-4 mb-6">
            <span className="text-indigo-600 font-bold tracking-widest uppercase text-xs">{product.category}</span>
            <div className="flex items-center gap-1.5 bg-amber-50 px-3 py-1 rounded-full">
              <Star size={14} className="fill-amber-400 text-amber-400" />
              <span className="text-xs font-black text-amber-700">{product.rating}</span>
              <span className="text-xs text-amber-600 font-medium">({product.reviewsCount} reviews)</span>
            </div>
          </div>
          
          <h1 className="text-5xl font-black serif text-gray-900 mb-6 leading-tight">{product.name}</h1>
          <p className="text-3xl font-bold text-gray-900 mb-8">${product.price.toFixed(2)}</p>
          
          <div className="prose prose-indigo max-w-none text-gray-600 leading-relaxed mb-10">
            <p>{product.description}</p>
            <ul className="mt-4 space-y-2">
              <li className="flex items-center gap-2 text-sm"><CheckCircle2 size={16} className="text-indigo-600" /> Ethically sourced materials</li>
              <li className="flex items-center gap-2 text-sm"><CheckCircle2 size={16} className="text-indigo-600" /> 2-year premium warranty</li>
              <li className="flex items-center gap-2 text-sm"><CheckCircle2 size={16} className="text-indigo-600" /> Free global express shipping</li>
            </ul>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4">
            <div className="flex items-center border border-gray-200 rounded-2xl p-1 bg-white">
              <button 
                onClick={() => setQty(Math.max(1, qty - 1))}
                className="p-3 text-gray-400 hover:text-gray-900 transition"
              >
                <Minus size={20} />
              </button>
              <span className="w-12 text-center font-bold text-gray-900">{qty}</span>
              <button 
                onClick={() => setQty(qty + 1)}
                className="p-3 text-gray-400 hover:text-gray-900 transition"
              >
                <Plus size={20} />
              </button>
            </div>
            
            <button 
              onClick={() => {
                for (let i = 0; i < qty; i++) addToCart(product);
              }}
              className="flex-1 w-full bg-gray-900 text-white py-5 rounded-2xl font-bold text-lg hover:bg-indigo-600 transition shadow-xl shadow-gray-900/10 flex items-center justify-center gap-3"
            >
              <ShoppingBag size={22} /> Add to Cart
            </button>
            
            <button 
              onClick={() => toggleWishlist(product.id)}
              className={`p-5 rounded-2xl border transition ${wishlist.includes(product.id) ? 'bg-rose-50 border-rose-100 text-rose-500' : 'bg-white border-gray-100 text-gray-400 hover:text-rose-500'}`}
            >
              <Heart size={22} fill={wishlist.includes(product.id) ? 'currentColor' : 'none'} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const CartPage = () => {
  const { cart, updateQuantity, removeFromCart } = useAppContext();
  const navigate = useNavigate();
  
  const subtotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const shipping = subtotal > 500 ? 0 : 25;
  const tax = subtotal * 0.08;
  const total = subtotal + shipping + tax;

  if (cart.length === 0) return (
    <div className="max-w-7xl mx-auto px-4 py-20 text-center">
      <div className="inline-block p-10 bg-indigo-50 rounded-full mb-8">
        <ShoppingBag size={80} className="text-indigo-300" />
      </div>
      <h2 className="text-4xl font-black serif mb-4">Your bag is empty</h2>
      <p className="text-gray-500 max-w-md mx-auto mb-10 text-lg">It seems you haven't added any premium essentials yet. Explore our latest drops and find your style.</p>
      <button onClick={() => navigate('/shop')} className="bg-gray-900 text-white px-12 py-5 rounded-2xl font-bold shadow-xl hover:bg-indigo-600 transition">Start Shopping</button>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-5xl font-black serif mb-12">Shopping Bag</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
        <div className="lg:col-span-8 space-y-8">
          {cart.map(item => (
            <div key={item.id} className="group bg-white rounded-3xl p-6 border border-gray-100 shadow-sm hover:shadow-lg transition-all duration-300 flex items-center gap-8">
              <div className="w-32 h-32 rounded-2xl overflow-hidden bg-gray-100 shrink-0">
                <img src={item.image} alt={item.name} className="w-full h-full object-cover group-hover:scale-110 transition duration-500" />
              </div>
              <div className="flex-1">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-xl font-bold text-gray-900 hover:text-indigo-600 cursor-pointer">{item.name}</h3>
                  <button onClick={() => removeFromCart(item.id)} className="text-gray-400 hover:text-rose-500 transition">
                    <Trash2 size={20} />
                  </button>
                </div>
                <p className="text-gray-500 text-sm mb-6 line-clamp-1">{item.description}</p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center bg-gray-50 p-1 rounded-xl">
                    <button onClick={() => updateQuantity(item.id, -1)} className="p-2 text-gray-400 hover:text-gray-900"><Minus size={16} /></button>
                    <span className="w-10 text-center font-bold text-gray-900">{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.id, 1)} className="p-2 text-gray-400 hover:text-gray-900"><Plus size={16} /></button>
                  </div>
                  <span className="text-xl font-black text-gray-900">${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="lg:col-span-4">
          <div className="bg-white rounded-3xl p-10 border border-gray-100 shadow-xl sticky top-32">
            <h3 className="text-2xl font-bold mb-8">Summary</h3>
            <div className="space-y-6">
              <div className="flex justify-between text-gray-600 font-medium">
                <span>Subtotal</span>
                <span className="text-gray-900">${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-600 font-medium">
                <span>Estimated Shipping</span>
                <span className="text-gray-900">{shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}</span>
              </div>
              <div className="flex justify-between text-gray-600 font-medium">
                <span>Estimated Tax (8%)</span>
                <span className="text-gray-900">${tax.toFixed(2)}</span>
              </div>
              <div className="h-px bg-gray-100"></div>
              <div className="flex justify-between text-2xl font-black">
                <span>Total</span>
                <span className="text-indigo-600">${total.toFixed(2)}</span>
              </div>
            </div>
            <Link 
              to="/checkout"
              className="block w-full text-center bg-indigo-600 text-white py-5 rounded-2xl font-bold mt-10 hover:bg-indigo-700 transition shadow-xl shadow-indigo-600/20"
            >
              Checkout Now
            </Link>
            <div className="mt-8 flex items-center justify-center gap-4">
              <div className="w-10 h-6 bg-gray-100 rounded"></div>
              <div className="w-10 h-6 bg-gray-100 rounded"></div>
              <div className="w-10 h-6 bg-gray-100 rounded"></div>
              <div className="w-10 h-6 bg-gray-100 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const AdminDashboard = () => {
  const { products, orders, setProducts } = useAppContext();
  
  // Stats
  const totalSales = orders.reduce((acc, o) => acc + o.total, 0);
  const activeOrders = orders.filter(o => o.status !== 'Delivered').length;
  const totalProducts = products.length;

  // Chart data
  const data = [
    { name: 'Mon', sales: 4000, revenue: 2400 },
    { name: 'Tue', sales: 3000, revenue: 1398 },
    { name: 'Wed', sales: 2000, revenue: 9800 },
    { name: 'Thu', sales: 2780, revenue: 3908 },
    { name: 'Fri', sales: 1890, revenue: 4800 },
    { name: 'Sat', sales: 2390, revenue: 3800 },
    { name: 'Sun', sales: 3490, revenue: 4300 },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="flex flex-col md:flex-row items-start justify-between gap-4 mb-12">
        <div>
          <h1 className="text-4xl font-black serif">Admin Console</h1>
          <p className="text-gray-500 mt-2">Welcome back. Here's what's happening today.</p>
        </div>
        <div className="flex gap-4">
          <button className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-indigo-700 transition shadow-lg shadow-indigo-600/20">
            <Plus size={20} /> New Product
          </button>
          <button className="bg-white text-gray-900 border border-gray-100 px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-gray-50 transition shadow-sm">
            <Settings size={20} /> Shop Settings
          </button>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
        {[
          { label: 'Total Revenue', value: `$${totalSales.toLocaleString()}`, icon: <TrendingUp className="text-emerald-500" />, trend: '+12.5%' },
          { label: 'Active Orders', value: activeOrders, icon: <Truck className="text-amber-500" />, trend: '2 pending' },
          { label: 'Total Products', value: totalProducts, icon: <Box className="text-indigo-500" />, trend: '5 categories' },
          { label: 'Platform Users', value: '1,284', icon: <Users className="text-rose-500" />, trend: '+48 new' }
        ].map((card, idx) => (
          <div key={idx} className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <div className="p-3 bg-gray-50 rounded-2xl">{card.icon}</div>
              <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">{card.trend}</span>
            </div>
            <p className="text-sm font-bold text-gray-400 mb-1">{card.label}</p>
            <h4 className="text-3xl font-black text-gray-900">{card.value}</h4>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-12">
          {/* Revenue Chart */}
          <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
            <h3 className="text-xl font-bold mb-8">Revenue Overview</h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data}>
                  <defs>
                    <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} />
                  <Tooltip 
                    contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}}
                  />
                  <Area type="monotone" dataKey="revenue" stroke="#4f46e5" strokeWidth={4} fillOpacity={1} fill="url(#colorRev)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Product Management Table */}
          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="p-8 border-b border-gray-50 flex items-center justify-between">
              <h3 className="text-xl font-bold">Inventory Control</h3>
              <div className="flex items-center gap-2">
                <button className="text-xs font-bold text-gray-400 hover:text-indigo-600 transition">EXPORT CSV</button>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-gray-50/50">
                  <tr>
                    <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest">Product</th>
                    <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest">Category</th>
                    <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest">Stock</th>
                    <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest">Price</th>
                    <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {products.map(p => (
                    <tr key={p.id} className="hover:bg-gray-50/50 transition">
                      <td className="px-8 py-5">
                        <div className="flex items-center gap-4">
                          <img src={p.image} className="w-12 h-12 rounded-xl object-cover" />
                          <span className="font-bold text-gray-900">{p.name}</span>
                        </div>
                      </td>
                      <td className="px-8 py-5">
                        <span className="text-sm font-semibold text-gray-500 bg-gray-100 px-3 py-1 rounded-full">{p.category}</span>
                      </td>
                      <td className="px-8 py-5">
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${p.stock < 10 ? 'bg-rose-500 animate-pulse' : 'bg-emerald-500'}`}></div>
                          <span className={`font-bold ${p.stock < 10 ? 'text-rose-600' : 'text-gray-900'}`}>{p.stock} units</span>
                        </div>
                      </td>
                      <td className="px-8 py-5 font-black text-gray-900">${p.price.toFixed(2)}</td>
                      <td className="px-8 py-5">
                        <button className="text-indigo-600 font-bold hover:underline">EDIT</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="space-y-12">
          {/* Recent Sales / Orders */}
          <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
            <h3 className="text-xl font-bold mb-8">Recent Orders</h3>
            <div className="space-y-8">
              {orders.length > 0 ? orders.map(order => (
                <div key={order.id} className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600 shrink-0">
                    <ShoppingBag size={24} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <p className="font-bold text-gray-900 truncate">Order #{order.id.slice(0, 8)}</p>
                      <span className="text-[10px] font-black uppercase text-amber-600">{order.status}</span>
                    </div>
                    <p className="text-xs text-gray-400 font-medium">{order.createdAt}</p>
                    <p className="text-sm font-black text-indigo-600 mt-2">${order.total.toFixed(2)}</p>
                  </div>
                </div>
              )) : (
                <p className="text-center text-gray-400 italic">No orders yet.</p>
              )}
            </div>
            <button className="w-full mt-10 text-gray-400 font-bold text-sm hover:text-indigo-600 transition">VIEW ALL ORDERS</button>
          </div>

          {/* AI Sales Assistant */}
          <div className="bg-gradient-to-br from-indigo-600 to-indigo-800 p-8 rounded-3xl text-white shadow-xl shadow-indigo-900/20">
            <div className="flex items-center gap-3 mb-6">
              <MessageSquare size={24} />
              <h3 className="text-xl font-bold">Urban Mart AI Agent</h3>
            </div>
            <p className="text-indigo-100 text-sm leading-relaxed mb-8">
              "You've had a 15% uptick in Accessories this week. I recommend pushing our top-tier watches on the homepage hero for maximum conversion."
            </p>
            <button className="w-full bg-white text-indigo-600 py-3 rounded-xl font-bold hover:bg-indigo-50 transition">Get More Insights</button>
          </div>
        </div>
      </div>
    </div>
  );
};

const CheckoutPage = () => {
  const { cart, clearCart, placeOrder } = useAppContext();
  const navigate = useNavigate();
  const [address, setAddress] = useState('');
  const subtotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const total = subtotal * 1.08 + (subtotal > 500 ? 0 : 25);

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (!address) return alert('Please enter shipping address');
    placeOrder(address);
    clearCart();
    navigate('/success');
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-20">
      <SectionTitle title="Complete Purchase" subtitle="Enter your details to finalize your premium experience." />
      <div className="bg-white rounded-3xl shadow-xl p-10 border border-gray-100">
        <form onSubmit={handleCheckout} className="space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Full Name</label>
              <input type="text" className="w-full bg-gray-50 border-none rounded-2xl p-4 focus:ring-2 focus:ring-indigo-500/20 transition" placeholder="John Doe" required />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Email Address</label>
              <input type="email" className="w-full bg-gray-50 border-none rounded-2xl p-4 focus:ring-2 focus:ring-indigo-500/20 transition" placeholder="john@example.com" required />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Shipping Address</label>
            <textarea 
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full bg-gray-50 border-none rounded-2xl p-4 focus:ring-2 focus:ring-indigo-500/20 transition h-32" 
              placeholder="123 Luxury Lane, Suite 100..."
              required 
            />
          </div>
          <div className="bg-gray-50 rounded-2xl p-8 space-y-4">
            <h4 className="font-bold text-lg mb-4">Payment Method</h4>
            <div className="flex items-center gap-4">
              <div className="flex-1 bg-white border-2 border-indigo-600 p-4 rounded-xl flex items-center justify-between">
                <span className="font-bold">Credit Card</span>
                <div className="flex gap-1"><div className="w-6 h-4 bg-gray-100"></div><div className="w-6 h-4 bg-gray-100"></div></div>
              </div>
              <div className="flex-1 bg-white border border-gray-100 p-4 rounded-xl flex items-center justify-between opacity-50">
                <span className="font-bold">PayPal</span>
              </div>
            </div>
          </div>
          <div className="flex items-center justify-between pt-6 border-t border-gray-100">
            <div>
              <p className="text-gray-400 font-medium">Total Amount</p>
              <p className="text-3xl font-black text-indigo-600">${total.toFixed(2)}</p>
            </div>
            <button type="submit" className="bg-gray-900 text-white px-12 py-5 rounded-2xl font-bold hover:bg-indigo-600 transition shadow-xl">Place Your Order</button>
          </div>
        </form>
      </div>
    </div>
  );
};

const SuccessPage = () => {
  return (
    <div className="max-w-2xl mx-auto px-4 py-32 text-center">
      <div className="inline-block p-10 bg-emerald-50 rounded-full mb-10 text-emerald-500">
        <CheckCircle2 size={80} strokeWidth={3} />
      </div>
      <h1 className="text-5xl font-black serif mb-6">Thank You.</h1>
      <p className="text-gray-500 text-lg leading-relaxed mb-12">
        Your order has been placed successfully and is now being handcrafted for shipment. You will receive an email confirmation shortly.
      </p>
      <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
        <Link to="/shop" className="w-full sm:w-auto bg-gray-900 text-white px-10 py-4 rounded-2xl font-bold">Continue Shopping</Link>
        <Link to="/" className="w-full sm:w-auto bg-gray-50 text-gray-600 px-10 py-4 rounded-2xl font-bold">Return to Home</Link>
      </div>
    </div>
  );
};

// --- Main App & Provider ---

export default function App() {
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [user, setUser] = useState<User | null>(MOCK_USER);
  const [orders, setOrders] = useState<Order[]>([]);
  const [isAiOpen, setIsAiOpen] = useState(false);
  const [aiMessage, setAiMessage] = useState("Hi! I'm your Urban Mart Style Assistant. How can I help you elevate your lifestyle today?");
  const [aiInput, setAiInput] = useState("");
  const [isAiLoading, setIsAiLoading] = useState(false);

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === product.id);
      if (existing) {
        return prev.map(i => i.id === product.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(i => i.id !== productId));
  };

  const updateQuantity = (productId: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === productId) {
        return { ...item, quantity: Math.max(1, item.quantity + delta) };
      }
      return item;
    }));
  };

  const toggleWishlist = (productId: string) => {
    setWishlist(prev => prev.includes(productId) ? prev.filter(id => id !== productId) : [...prev, productId]);
  };

  const clearCart = () => setCart([]);

  const placeOrder = (address: string) => {
    const subtotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
    const newOrder: Order = {
      id: Math.random().toString(36).substr(2, 9).toUpperCase(),
      userId: user?.id || 'guest',
      items: [...cart],
      total: subtotal * 1.08 + (subtotal > 500 ? 0 : 25),
      status: 'Pending',
      createdAt: new Date().toLocaleDateString(),
      shippingAddress: address
    };
    setOrders(prev => [newOrder, ...prev]);
  };

  const handleAiAsk = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiInput.trim()) return;
    setIsAiLoading(true);
    const userQuery = aiInput;
    setAiInput("");
    setAiMessage(prev => `Ask: ${userQuery}\n\n...Thinking...`);
    const advice = await getShoppingAdvice(userQuery, products);
    setAiMessage(advice);
    setIsAiLoading(false);
  };

  return (
    <AppContext.Provider value={{
      products, cart, wishlist, user, orders,
      addToCart, removeFromCart, updateQuantity, toggleWishlist, clearCart, placeOrder,
      login: () => setUser(MOCK_USER), logout: () => setUser(null), setProducts
    }}>
      <HashRouter>
        <div className="min-h-screen flex flex-col bg-gray-50/30">
          <Navbar />
          <main className="flex-grow">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/shop" element={<ShopPage />} />
              <Route path="/product/:id" element={<ProductDetailsPage />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/success" element={<SuccessPage />} />
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/profile" element={<div className="py-20 text-center font-bold">Profile Page - Coming Soon</div>} />
              <Route path="/wishlist" element={<div className="py-20 text-center font-bold">Wishlist Page - Coming Soon</div>} />
            </Routes>
          </main>
          
          <footer className="bg-white border-t border-gray-100 py-16">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
                <div className="space-y-6">
                  <h3 className="text-2xl font-black serif">URBAN MART.</h3>
                  <p className="text-gray-500 text-sm leading-relaxed">Redefining the standard of premium goods with a focus on minimalist aesthetics and sustainable luxury.</p>
                  <div className="flex gap-4">
                    <div className="w-10 h-10 rounded-full bg-gray-100"></div>
                    <div className="w-10 h-10 rounded-full bg-gray-100"></div>
                    <div className="w-10 h-10 rounded-full bg-gray-100"></div>
                  </div>
                </div>
                <div>
                  <h4 className="font-bold text-gray-900 mb-6">Collections</h4>
                  <ul className="space-y-4 text-sm text-gray-500 font-medium">
                    <li className="hover:text-indigo-600 cursor-pointer transition">Aether Series</li>
                    <li className="hover:text-indigo-600 cursor-pointer transition">Silk & Linen</li>
                    <li className="hover:text-indigo-600 cursor-pointer transition">Oak Wood Decor</li>
                    <li className="hover:text-indigo-600 cursor-pointer transition">Limited Editions</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-bold text-gray-900 mb-6">Experience</h4>
                  <ul className="space-y-4 text-sm text-gray-500 font-medium">
                    <li className="hover:text-indigo-600 cursor-pointer transition">Store Locator</li>
                    <li className="hover:text-indigo-600 cursor-pointer transition">Personal Stylist</li>
                    <li className="hover:text-indigo-600 cursor-pointer transition">Membership</li>
                    <li className="hover:text-indigo-600 cursor-pointer transition">Sustainability Report</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-bold text-gray-900 mb-6">Newsletter</h4>
                  <p className="text-sm text-gray-500 mb-6">Join the Urban Mart inner circle for early access and insights.</p>
                  <div className="flex gap-2">
                    <input type="email" placeholder="Email address" className="bg-gray-50 border-none rounded-xl px-4 py-2 flex-grow focus:ring-2 focus:ring-indigo-500/20" />
                    <button className="bg-gray-900 text-white px-4 py-2 rounded-xl text-sm font-bold">Join</button>
                  </div>
                </div>
              </div>
              <div className="pt-8 border-t border-gray-50 flex flex-col md:flex-row justify-between items-center gap-4 text-xs font-bold text-gray-400 uppercase tracking-widest">
                <div className="text-center md:text-left">
                  <p>&copy; 2026 Urban Mart Collective. All rights reserved.</p>
                  <p className="mt-1 text-indigo-500 tracking-normal normal-case font-medium">Made by Abdul Muqeet</p>
                </div>
                <div className="flex gap-8">
                  <span>Privacy</span>
                  <span>Terms</span>
                  <span>Cookies</span>
                </div>
              </div>
            </div>
          </footer>

          {/* Floating AI Assistant */}
          <div className="fixed bottom-8 right-8 z-[100]">
            {isAiOpen && (
              <div className="mb-4 w-80 sm:w-96 glass rounded-3xl shadow-2xl overflow-hidden animate-fade-in-up border border-indigo-100">
                <div className="bg-indigo-600 p-6 text-white flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                      <MessageSquare size={18} />
                    </div>
                    <span className="font-bold">Urban Mart Style AI</span>
                  </div>
                  <button onClick={() => setIsAiOpen(false)} className="hover:rotate-90 transition duration-300">
                    <X size={20} />
                  </button>
                </div>
                <div className="p-6 bg-white/50 h-80 overflow-y-auto scrollbar-hide space-y-4">
                  <div className="bg-indigo-50 p-4 rounded-2xl rounded-tl-none text-indigo-900 text-sm leading-relaxed border border-indigo-100 whitespace-pre-wrap">
                    {aiMessage}
                  </div>
                  {isAiLoading && (
                    <div className="flex gap-1">
                      <div className="w-1.5 h-1.5 bg-indigo-300 rounded-full animate-bounce"></div>
                      <div className="w-1.5 h-1.5 bg-indigo-300 rounded-full animate-bounce delay-100"></div>
                      <div className="w-1.5 h-1.5 bg-indigo-300 rounded-full animate-bounce delay-200"></div>
                    </div>
                  )}
                </div>
                <form onSubmit={handleAiAsk} className="p-4 bg-white border-t border-gray-100 flex gap-2">
                  <input 
                    type="text" 
                    value={aiInput}
                    onChange={(e) => setAiInput(e.target.value)}
                    placeholder="Ask about styles, sizes..." 
                    className="flex-grow bg-gray-50 border-none rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-indigo-500/20"
                  />
                  <button className="bg-indigo-600 text-white p-3 rounded-xl hover:bg-indigo-700 transition shadow-lg shadow-indigo-600/20">
                    <ChevronRight size={20} />
                  </button>
                </form>
              </div>
            )}
            <button 
              onClick={() => setIsAiOpen(!isAiOpen)}
              className="bg-gray-900 text-white w-16 h-16 rounded-full flex items-center justify-center shadow-2xl hover:scale-110 transition duration-300 hover:bg-indigo-600"
            >
              {isAiOpen ? <X size={28} /> : <MessageSquare size={28} />}
            </button>
          </div>
        </div>
      </HashRouter>
    </AppContext.Provider>
  );
}
