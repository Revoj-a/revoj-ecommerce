export const ROUTES = {
  home: "/",
  signIn: "/sign-in",
  unauthorized: "/unauthorized",
  cart: "/cart",
  shippingAddress: "/shipping-address",
  paymentMethod: "/payment-method",
  placeOrder: "/place-order",
  search: "/search",
  product: {
    details: (slug: string) => `/product/${slug}`,
  },
  order: {
    details: (id: string) => `/order/${id}`,
  },
  user: {
    profile: "/user/profile",
    orders: "/user/orders",
  },
  admin: {
    root: "/admin",
    overview: "/admin/overview",
    products: "/admin/products",
    productCreate: "/admin/products/create",
    productUpdate: (id: string) => `/admin/products/${id}`,
    orders: "/admin/orders",
    users: "/admin/users",
    userUpdate: (id: string) => `/admin/users/${id}`,
  },
} as const;
