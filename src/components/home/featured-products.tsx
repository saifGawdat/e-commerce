"use client";

import * as React from "react";
import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import Image from "next/image";
import { motion } from "framer-motion";
import { Heart, ArrowRight, ShoppingBag } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { useCartStore } from "@/store/cart-store";
import { useWishlistStore } from "@/store/wishlist-store";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

interface Product {
  id: string;
  name: string;
  nameAr?: string;
  slug: string;
  price: number;
  images: Array<{
    id: string;
    url: string;
    position: number;
  }>;
  category: {
    id: string;
    name: string;
    nameAr?: string;
    slug: string;
  };
  isNew: boolean;
  featured: boolean;
}

interface ProductCardProps {
  product: Product;
  index: number;
  locale: string;
  t: ReturnType<typeof useTranslations<"home.featuredProducts">>;
}

const ProductCard: React.FC<ProductCardProps> = ({
  product,
  index,
  locale,
  t,
}) => {
  const [isHovered, setIsHovered] = React.useState(false);
  const addToCart = useCartStore((state) => state.addItem);
  const {
    addItem: addToWishlist,
    removeItem: removeFromWishlist,
    isInWishlist,
  } = useWishlistStore();

  const inWishlist = isInWishlist(product.id);

  // Get product name based on locale
  const productName =
    locale === "ar" ? product.nameAr || product.name : product.name;
  const categoryName =
    locale === "ar"
      ? product.category.nameAr || product.category.name
      : product.category.name;

  // Get images
  const mainImage = product.images[0]?.url || "/placeholder-product.jpg";
  const hoverImage = product.images[1]?.url || mainImage;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    addToCart({
      productId: product.id,
      name: productName,
      price: product.price,
      image: mainImage,
      quantity: 1,
      slug: product.slug,
    });
    toast.success(t("addedToBag"));
  };

  const handleWishlistToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    if (inWishlist) {
      removeFromWishlist(product.id);
      toast.success(t("removedFromWishlist"));
    } else {
      addToWishlist({
        productId: product.id,
        name: productName,
        price: product.price,
        image: mainImage,
        slug: product.slug,
      });
      toast.success(t("addedToWishlist"));
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, delay: index * 0.1 }}
      className="group"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Link href={`/product/${product.slug}`}>
        {/* Image Container */}
        <div className="relative aspect-product overflow-hidden bg-gray-100 mb-4">
          {/* Main Image */}
          <Image
            src={mainImage}
            alt={productName}
            fill
            className={`object-cover transition-opacity duration-500 ${
              isHovered ? "opacity-0" : "opacity-100"
            }`}
          />
          {/* Hover Image */}
          <Image
            src={hoverImage}
            alt={productName}
            fill
            className={`object-cover transition-opacity duration-500 ${
              isHovered ? "opacity-100" : "opacity-0"
            }`}
          />

          {/* Badges */}
          {product.isNew && (
            <div className="absolute top-4 start-4">
              <Badge variant="new">{t("new")}</Badge>
            </div>
          )}

          {/* Actions */}
          <div className="absolute top-4 end-4 flex flex-col gap-2">
            <button
              onClick={handleWishlistToggle}
              className={`w-10 h-10 bg-white flex items-center justify-center shadow-md transition-all duration-300 ${
                isHovered
                  ? "opacity-100 translate-x-0"
                  : "opacity-0 translate-x-4 rtl:-translate-x-4"
              } hover:bg-black hover:text-white`}
              aria-label={
                inWishlist ? "Remove from wishlist" : "Add to wishlist"
              }
            >
              <Heart
                className={`w-5 h-5 ${inWishlist ? "fill-red-500 text-red-500" : ""}`}
              />
            </button>
          </div>

          {/* Quick Add */}
          <div
            className={`absolute bottom-0 left-0 right-0 p-4 transition-all duration-300 ${
              isHovered
                ? "opacity-100 translate-y-0"
                : "opacity-0 translate-y-4"
            }`}
          >
            <button
              onClick={handleAddToCart}
              className="w-full bg-black text-white py-3 text-sm uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-gold hover:text-white transition-colors"
            >
              <ShoppingBag className="w-4 h-4" />
              {t("addToBag")}
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="text-center">
          <p className="text-xs uppercase tracking-wider text-gray-500 mb-1">
            {categoryName}
          </p>
          <h3 className="font-medium text-black group-hover:text-gold transition-colors mb-2">
            {productName}
          </h3>
          <p className="text-gray-800">{formatPrice(product.price)}</p>
        </div>
      </Link>
    </motion.div>
  );
};

export const FeaturedProducts: React.FC = () => {
  const locale = useLocale();
  const t = useTranslations("home.featuredProducts");
  const tCommon = useTranslations("common");
  const [products, setProducts] = React.useState<Product[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const fetchProducts = async () => {
      try {
        // Try bestsellers first, fallback to random
        const response = await fetch(
          "/api/featured-products?type=bestsellers&limit=4",
        );
        const data = await response.json();

        if (data.data && data.data.length > 0) {
          setProducts(data.data);
        } else {
          // Fallback to random products
          const randomResponse = await fetch(
            "/api/featured-products?type=random&limit=4",
          );
          const randomData = await randomResponse.json();
          setProducts(randomData.data || []);
        }
      } catch (error) {
        console.error("Error fetching featured products:", error);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  if (loading) {
    return (
      <section className="section-padding bg-white">
        <div className="container-luxury">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between mb-12">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-gold mb-4">
                {t("tagline")}
              </p>
              <h2 className="font-heading text-h2">{t("title")}</h2>
            </div>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {[...Array(4)].map((_, index) => (
              <div key={index} className="animate-pulse">
                <div className="aspect-product bg-gray-200 mb-4"></div>
                <div className="text-center">
                  <div className="h-3 bg-gray-200 mb-1"></div>
                  <div className="h-4 bg-gray-200 mb-2"></div>
                  <div className="h-4 bg-gray-200"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (products.length === 0) {
    return null;
  }

  return (
    <section className="section-padding bg-white">
      <div className="container-luxury">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="flex flex-col md:flex-row md:items-end md:justify-between mb-12"
        >
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-gold mb-4">
              {t("tagline")}
            </p>
            <h2 className="font-heading text-h2">{t("title")}</h2>
          </div>
          <Link
            href="/shop"
            className="flex items-center gap-2 text-sm uppercase tracking-wider mt-4 md:mt-0 hover:text-gold transition-colors"
          >
            {tCommon("viewAll")}
            <ArrowRight className="w-4 h-4 rtl:rotate-180" />
          </Link>
        </motion.div>

        {/* Products Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {products.map((product, index) => (
            <ProductCard
              key={product.id}
              product={product}
              index={index}
              locale={locale}
              t={t}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
