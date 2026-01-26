"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import Image from "next/image";
import { motion } from "framer-motion";
import { Heart, ArrowRight, ShoppingBag } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { useCartStore } from "@/store/cart-store";
import { useWishlistStore } from "@/store/wishlist-store";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

// Sample products data - will be fetched from API later
const sampleProducts = [
  {
    id: "1",
    name: "Golden Elegance Necklace",
    slug: "golden-elegance-necklace",
    price: 12500,
    image: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?q=80&w=600",
    hoverImage: "https://images.unsplash.com/photo-1611085583191-a3b181a88401?q=80&w=600",
    category: "Necklaces",
    isNew: true,
    isFeatured: true,
  },
  {
    id: "2",
    name: "Diamond Solitaire Ring",
    slug: "diamond-solitaire-ring",
    price: 28000,
    image: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?q=80&w=600",
    hoverImage: "https://images.unsplash.com/photo-1603561591411-07134e71a2a9?q=80&w=600",
    category: "Rings",
    isNew: false,
    isFeatured: true,
  },
  {
    id: "3",
    name: "Pearl Drop Earrings",
    slug: "pearl-drop-earrings",
    price: 8500,
    image: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?q=80&w=600",
    hoverImage: "https://images.unsplash.com/photo-1617038220319-276d3cfab638?q=80&w=600",
    category: "Earrings",
    isNew: true,
    isFeatured: true,
  },
  {
    id: "4",
    name: "Gold Chain Bracelet",
    slug: "gold-chain-bracelet",
    price: 9800,
    image: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?q=80&w=600",
    hoverImage: "https://images.unsplash.com/photo-1573408301185-9146fe634ad0?q=80&w=600",
    category: "Bracelets",
    isNew: false,
    isFeatured: true,
  },
];

interface ProductCardProps {
  product: typeof sampleProducts[0];
  index: number;
  t: ReturnType<typeof useTranslations<"home.featuredProducts">>;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, index, t }) => {
  const [isHovered, setIsHovered] = React.useState(false);
  const addToCart = useCartStore((state) => state.addItem);
  const { addItem: addToWishlist, removeItem: removeFromWishlist, isInWishlist } = useWishlistStore();

  const inWishlist = isInWishlist(product.id);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    addToCart({
      productId: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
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
        name: product.name,
        price: product.price,
        image: product.image,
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
            src={product.image}
            alt={product.name}
            fill
            className={`object-cover transition-opacity duration-500 ${
              isHovered ? "opacity-0" : "opacity-100"
            }`}
          />
          {/* Hover Image */}
          <Image
            src={product.hoverImage}
            alt={product.name}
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
                isHovered ? "opacity-100 translate-x-0" : "opacity-0 translate-x-4 rtl:-translate-x-4"
              } hover:bg-black hover:text-white`}
              aria-label={inWishlist ? "Remove from wishlist" : "Add to wishlist"}
            >
              <Heart
                className={`w-5 h-5 ${inWishlist ? "fill-red-500 text-red-500" : ""}`}
              />
            </button>
          </div>

          {/* Quick Add */}
          <div
            className={`absolute bottom-0 left-0 right-0 p-4 transition-all duration-300 ${
              isHovered ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            }`}
          >
            <button
              onClick={handleAddToCart}
              className="w-full bg-black text-white py-3 text-sm uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-gold hover:text-black transition-colors"
            >
              <ShoppingBag className="w-4 h-4" />
              {t("addToBag")}
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="text-center">
          <p className="text-xs uppercase tracking-wider text-gray-500 mb-1">
            {product.category}
          </p>
          <h3 className="font-medium text-black group-hover:text-gold transition-colors mb-2">
            {product.name}
          </h3>
          <p className="text-gray-800">{formatPrice(product.price)}</p>
        </div>
      </Link>
    </motion.div>
  );
};

export const FeaturedProducts: React.FC = () => {
  const t = useTranslations("home.featuredProducts");
  const tCommon = useTranslations("common");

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
            <h2 className="font-heading text-h2">
              {t("title")}
            </h2>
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
          {sampleProducts.map((product, index) => (
            <ProductCard key={product.id} product={product} index={index} t={t} />
          ))}
        </div>
      </div>
    </section>
  );
};
