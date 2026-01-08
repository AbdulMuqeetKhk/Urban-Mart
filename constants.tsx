
import { Product, Category, Role, User } from './types';

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: '1',
    name: 'Aether Minimalist Watch',
    description: 'Precision engineering meets timeless design. A sapphire crystal face with a brushed steel finish.',
    price: 249.00,
    category: 'Accessories',
    image: 'https://picsum.photos/seed/watch/600/600',
    stock: 12,
    rating: 4.8,
    reviewsCount: 124,
    tags: ['Luxury', 'Minimalist', 'Tech'],
    isNew: true
  },
  {
    id: '2',
    name: 'Urban Silk Blouse',
    description: '100% pure Mulberry silk, tailored for a fluid, elegant silhouette.',
    price: 185.00,
    category: 'Apparel',
    image: 'https://picsum.photos/seed/blouse/600/600',
    stock: 25,
    rating: 4.5,
    reviewsCount: 89,
    tags: ['Premium', 'Organic'],
    discount: 15
  },
  {
    id: '3',
    name: 'Nordic Oak Table Lamp',
    description: 'Soft-touch oak base with a hand-blown glass shade for warm, ambient lighting.',
    price: 120.00,
    category: 'Home Decor',
    image: 'https://picsum.photos/seed/lamp/600/600',
    stock: 8,
    rating: 4.9,
    reviewsCount: 56,
    tags: ['Interior', 'Natural']
  },
  {
    id: '4',
    name: 'Canvas Tote Luxe',
    description: 'Durable heavyweight canvas with leather detailing and a structured bottom.',
    price: 75.00,
    category: 'Accessories',
    image: 'https://picsum.photos/seed/bag/600/600',
    stock: 50,
    rating: 4.2,
    reviewsCount: 210,
    tags: ['Essentials', 'Durable']
  },
  {
    id: '5',
    name: 'Cashmere Lounge Set',
    description: 'Ultra-soft Mongolian cashmere for the ultimate luxury relaxation experience.',
    price: 340.00,
    category: 'Apparel',
    image: 'https://picsum.photos/seed/cashmere/600/600',
    stock: 5,
    rating: 5.0,
    reviewsCount: 12,
    tags: ['Winter', 'Luxury'],
    isNew: true
  },
  {
    id: '6',
    name: 'Ceramic Pour-Over Kit',
    description: 'Handcrafted ceramic dripper and server for the perfect artisanal coffee.',
    price: 89.00,
    category: 'Kitchen',
    image: 'https://picsum.photos/seed/coffee/600/600',
    stock: 15,
    rating: 4.7,
    reviewsCount: 45,
    tags: ['Coffee', 'Handmade']
  }
];

export const CATEGORIES: Category[] = [
  { id: 'all', name: 'All Products', image: 'https://picsum.photos/seed/shop/400/400' },
  { id: 'apparel', name: 'Apparel', image: 'https://picsum.photos/seed/clothes/400/400' },
  { id: 'accessories', name: 'Accessories', image: 'https://picsum.photos/seed/acc/400/400' },
  { id: 'home-decor', name: 'Home Decor', image: 'https://picsum.photos/seed/home/400/400' },
  { id: 'kitchen', name: 'Kitchen', image: 'https://picsum.photos/seed/cook/400/400' }
];

export const MOCK_USER: User = {
  id: 'u1',
  name: 'Alex Rivera',
  email: 'admin@urbanmart.com',
  role: Role.ADMIN,
  avatar: 'https://i.pravatar.cc/150?u=u1'
};
