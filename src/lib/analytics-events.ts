// Analytics event tracking utilities for e-commerce
// Supports Google Analytics 4, Facebook Pixel, TikTok Pixel, and Snapchat Pixel

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
    ttq?: {
      track: (...args: unknown[]) => void;
      identify: (...args: unknown[]) => void;
    };
    snaptr?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

export interface ProductData {
  id: string;
  name: string;
  price: number;
  category?: string;
  variant?: string;
  quantity?: number;
  currency?: string;
}

export interface OrderData {
  orderId: string;
  orderNumber: string;
  total: number;
  subtotal: number;
  shippingFee: number;
  discountAmount?: number;
  currency?: string;
  items: ProductData[];
}

export interface CartData {
  items: ProductData[];
  total: number;
  currency?: string;
}

// Track page view across all platforms
export function trackPageView(url?: string, title?: string) {
  const pageUrl = url || window.location.pathname;
  const pageTitle = title || document.title;

  // Google Analytics
  if (window.gtag) {
    window.gtag("event", "page_view", {
      page_path: pageUrl,
      page_title: pageTitle,
    });
  }

  // Facebook Pixel (usually auto-tracks, but can be called manually)
  if (window.fbq) {
    window.fbq("track", "PageView");
  }

  // TikTok Pixel
  if (window.ttq) {
    window.ttq.track("ViewContent", {
      content_name: pageTitle,
    });
  }

  // Snapchat Pixel
  if (window.snaptr) {
    window.snaptr("track", "PAGE_VIEW");
  }
}

// Track product view
export function trackViewContent(product: ProductData) {
  const currency = product.currency || "EGP";

  // Google Analytics
  if (window.gtag) {
    window.gtag("event", "view_item", {
      currency,
      value: product.price,
      items: [
        {
          item_id: product.id,
          item_name: product.name,
          price: product.price,
          item_category: product.category,
          item_variant: product.variant,
          quantity: 1,
        },
      ],
    });
  }

  // Facebook Pixel
  if (window.fbq) {
    window.fbq("track", "ViewContent", {
      content_type: "product",
      content_ids: [product.id],
      content_name: product.name,
      content_category: product.category,
      value: product.price,
      currency,
    });
  }

  // TikTok Pixel
  if (window.ttq) {
    window.ttq.track("ViewContent", {
      content_id: product.id,
      content_name: product.name,
      content_category: product.category,
      price: product.price,
      currency,
      quantity: 1,
    });
  }

  // Snapchat Pixel
  if (window.snaptr) {
    window.snaptr("track", "VIEW_CONTENT", {
      item_ids: [product.id],
      item_category: product.category,
      price: product.price,
      currency,
    });
  }
}

// Track add to cart
export function trackAddToCart(product: ProductData, quantity: number = 1) {
  const currency = product.currency || "EGP";
  const value = product.price * quantity;

  // Google Analytics
  if (window.gtag) {
    window.gtag("event", "add_to_cart", {
      currency,
      value,
      items: [
        {
          item_id: product.id,
          item_name: product.name,
          price: product.price,
          item_category: product.category,
          item_variant: product.variant,
          quantity,
        },
      ],
    });
  }

  // Facebook Pixel
  if (window.fbq) {
    window.fbq("track", "AddToCart", {
      content_type: "product",
      content_ids: [product.id],
      content_name: product.name,
      content_category: product.category,
      value,
      currency,
      num_items: quantity,
    });
  }

  // TikTok Pixel
  if (window.ttq) {
    window.ttq.track("AddToCart", {
      content_id: product.id,
      content_name: product.name,
      content_category: product.category,
      price: product.price,
      currency,
      quantity,
      value,
    });
  }

  // Snapchat Pixel
  if (window.snaptr) {
    window.snaptr("track", "ADD_CART", {
      item_ids: [product.id],
      item_category: product.category,
      price: product.price,
      currency,
      number_items: quantity,
    });
  }
}

// Track remove from cart
export function trackRemoveFromCart(product: ProductData, quantity: number = 1) {
  const currency = product.currency || "EGP";
  const value = product.price * quantity;

  // Google Analytics
  if (window.gtag) {
    window.gtag("event", "remove_from_cart", {
      currency,
      value,
      items: [
        {
          item_id: product.id,
          item_name: product.name,
          price: product.price,
          item_category: product.category,
          item_variant: product.variant,
          quantity,
        },
      ],
    });
  }

  // Facebook, TikTok, and Snapchat don't have specific remove_from_cart events
}

// Track initiate checkout
export function trackInitiateCheckout(cart: CartData) {
  const currency = cart.currency || "EGP";
  const numItems = cart.items.reduce((sum, item) => sum + (item.quantity || 1), 0);

  // Google Analytics
  if (window.gtag) {
    window.gtag("event", "begin_checkout", {
      currency,
      value: cart.total,
      items: cart.items.map((item) => ({
        item_id: item.id,
        item_name: item.name,
        price: item.price,
        item_category: item.category,
        item_variant: item.variant,
        quantity: item.quantity || 1,
      })),
    });
  }

  // Facebook Pixel
  if (window.fbq) {
    window.fbq("track", "InitiateCheckout", {
      content_type: "product",
      content_ids: cart.items.map((item) => item.id),
      value: cart.total,
      currency,
      num_items: numItems,
    });
  }

  // TikTok Pixel
  if (window.ttq) {
    window.ttq.track("InitiateCheckout", {
      content_ids: cart.items.map((item) => item.id),
      value: cart.total,
      currency,
      quantity: numItems,
    });
  }

  // Snapchat Pixel
  if (window.snaptr) {
    window.snaptr("track", "START_CHECKOUT", {
      item_ids: cart.items.map((item) => item.id),
      price: cart.total,
      currency,
      number_items: numItems,
    });
  }
}

// Track purchase
export function trackPurchase(order: OrderData) {
  const currency = order.currency || "EGP";

  // Google Analytics
  if (window.gtag) {
    window.gtag("event", "purchase", {
      transaction_id: order.orderId,
      value: order.total,
      currency,
      tax: 0,
      shipping: order.shippingFee,
      items: order.items.map((item) => ({
        item_id: item.id,
        item_name: item.name,
        price: item.price,
        item_category: item.category,
        item_variant: item.variant,
        quantity: item.quantity || 1,
      })),
    });
  }

  // Facebook Pixel
  if (window.fbq) {
    window.fbq("track", "Purchase", {
      content_type: "product",
      content_ids: order.items.map((item) => item.id),
      value: order.total,
      currency,
      num_items: order.items.reduce((sum, item) => sum + (item.quantity || 1), 0),
    });
  }

  // TikTok Pixel
  if (window.ttq) {
    window.ttq.track("CompletePayment", {
      content_ids: order.items.map((item) => item.id),
      value: order.total,
      currency,
      quantity: order.items.reduce((sum, item) => sum + (item.quantity || 1), 0),
    });
  }

  // Snapchat Pixel
  if (window.snaptr) {
    window.snaptr("track", "PURCHASE", {
      item_ids: order.items.map((item) => item.id),
      price: order.total,
      currency,
      transaction_id: order.orderId,
      number_items: order.items.reduce((sum, item) => sum + (item.quantity || 1), 0),
    });
  }
}

// Track search
export function trackSearch(query: string) {
  // Google Analytics
  if (window.gtag) {
    window.gtag("event", "search", {
      search_term: query,
    });
  }

  // Facebook Pixel
  if (window.fbq) {
    window.fbq("track", "Search", {
      search_string: query,
    });
  }

  // TikTok Pixel
  if (window.ttq) {
    window.ttq.track("Search", {
      query,
    });
  }

  // Snapchat Pixel
  if (window.snaptr) {
    window.snaptr("track", "SEARCH", {
      search_string: query,
    });
  }
}

// Track add to wishlist
export function trackAddToWishlist(product: ProductData) {
  const currency = product.currency || "EGP";

  // Google Analytics
  if (window.gtag) {
    window.gtag("event", "add_to_wishlist", {
      currency,
      value: product.price,
      items: [
        {
          item_id: product.id,
          item_name: product.name,
          price: product.price,
          item_category: product.category,
          item_variant: product.variant,
          quantity: 1,
        },
      ],
    });
  }

  // Facebook Pixel
  if (window.fbq) {
    window.fbq("track", "AddToWishlist", {
      content_type: "product",
      content_ids: [product.id],
      content_name: product.name,
      content_category: product.category,
      value: product.price,
      currency,
    });
  }

  // TikTok Pixel
  if (window.ttq) {
    window.ttq.track("AddToWishlist", {
      content_id: product.id,
      content_name: product.name,
      content_category: product.category,
      price: product.price,
      currency,
    });
  }

  // Snapchat Pixel
  if (window.snaptr) {
    window.snaptr("track", "ADD_TO_WISHLIST", {
      item_ids: [product.id],
      item_category: product.category,
      price: product.price,
      currency,
    });
  }
}

// Track sign up
export function trackSignUp(method?: string) {
  // Google Analytics
  if (window.gtag) {
    window.gtag("event", "sign_up", {
      method: method || "email",
    });
  }

  // Facebook Pixel
  if (window.fbq) {
    window.fbq("track", "CompleteRegistration");
  }

  // TikTok Pixel
  if (window.ttq) {
    window.ttq.track("CompleteRegistration");
  }

  // Snapchat Pixel
  if (window.snaptr) {
    window.snaptr("track", "SIGN_UP");
  }
}

// Track login
export function trackLogin(method?: string) {
  // Google Analytics
  if (window.gtag) {
    window.gtag("event", "login", {
      method: method || "email",
    });
  }

  // Other platforms don't have specific login events
}

// Generic event tracker for custom events
export function trackEvent(
  eventName: string,
  params?: Record<string, unknown>
) {
  // Google Analytics
  if (window.gtag) {
    window.gtag("event", eventName, params);
  }

  // For DataLayer (GTM)
  if (window.dataLayer) {
    window.dataLayer.push({
      event: eventName,
      ...params,
    });
  }
}

// Identify user for tracking
export function identifyUser(userId: string, userProperties?: Record<string, unknown>) {
  // Google Analytics
  if (window.gtag) {
    window.gtag("set", "user_properties", {
      user_id: userId,
      ...userProperties,
    });
  }

  // TikTok Pixel
  if (window.ttq) {
    window.ttq.identify({
      external_id: userId,
      ...userProperties,
    });
  }

  // For DataLayer (GTM)
  if (window.dataLayer) {
    window.dataLayer.push({
      event: "user_identified",
      user_id: userId,
      ...userProperties,
    });
  }
}
