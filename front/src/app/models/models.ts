export interface Category {
    _id: string;
    name: string;
    slug: string;
    description: string;
    icon: string;
    image?: string;
    color: string;
    isActive: boolean;
    parentCategory?: string | Category;
    createdAt?: string;
}

export interface Product {
    _id: string;
    name: string;
    description: string;
    price: number;
    originalPrice: number;
    category: string;
    brand: string;
    images: string[];
    stock: number;
    sold: number;
    rating: number;
    numReviews: number;
    featured: boolean;
    badge: string;
    specs?: any;
    warranty?: string;
    deliveryType?: string;
    reviews?: { user: string; name: string; rating: number; comment: string }[];
    createdAt?: string;
}

export interface User {
    _id: string;
    name: string;
    email: string;
    role: string;
    token: string;
    phone?: string;
    address?: { street?: string; city?: string; state?: string; zip?: string; pincode?: string; country?: string };
    createdAt?: string;
}

export interface CartItem {
    product: Product;
    qty: number;
}

export interface Order {
    _id: string;
    user?: { _id: string; name: string; email: string };
    orderItems: any[];
    shippingAddress: any;
    paymentMethod: string;
    itemsPrice: number;
    shippingPrice: number;
    taxPrice: number;
    totalPrice: number;
    isPaid: boolean;
    isDelivered: boolean;
    deliveredAt?: string;
    status: string;
    createdAt: string;
    updatedAt?: string;
}

export interface ProductResponse {
    products: Product[];
    total: number;
    page: number;
    pages: number;
}

