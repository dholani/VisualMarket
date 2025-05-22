import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import ProductCard from "./ProductCard";
import ProductDetailModal from "./ProductDetailModal";
import { Skeleton } from "@/components/ui/skeleton";

interface Product {
  id: number;
  title: string;
  description: string;
  price: string;
  imageUrl: string;
  sourceUrl: string;
  affiliateLink: string;
  source: string;
  category: string;
}

export default function TrendingProducts() {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { data, isLoading, error } = useQuery({
    queryKey: ['/api/products'],
  });

  const products = data?.products || [];

  const handleViewDetails = (product: Product) => {
    setSelectedProduct(product);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  // Render loading skeletons
  const renderSkeletons = () => {
    return Array.from({ length: 4 }).map((_, index) => (
      <div key={`skeleton-${index}`} className="bg-white rounded-lg shadow-sm overflow-hidden">
        <Skeleton className="pb-[75%] w-full" />
        <div className="p-4">
          <Skeleton className="h-4 w-3/4 mb-2" />
          <Skeleton className="h-4 w-1/2 mb-4" />
          <Skeleton className="h-6 w-1/3 mb-3" />
          <Skeleton className="h-10 w-full" />
        </div>
      </div>
    ));
  };

  if (error) {
    return (
      <section className="mb-12">
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg">
          <p>Failed to load trending products. Please try again later.</p>
        </div>
      </section>
    );
  }

  return (
    <section className="mb-12">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold">Trending Products</h2>
        <Link
          href="/category/all"
          className="text-primary font-medium flex items-center hover:underline"
        >
          View All
          <span className="material-icons text-sm ml-1">arrow_forward</span>
        </Link>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {isLoading
          ? renderSkeletons()
          : products.map((product: Product) => (
              <ProductCard
                key={product.id}
                id={product.id}
                title={product.title}
                price={product.price}
                imageUrl={product.imageUrl}
                source={product.source}
                onViewDetails={() => handleViewDetails(product)}
              />
            ))}
      </div>

      {selectedProduct && (
        <ProductDetailModal
          product={selectedProduct}
          isOpen={isModalOpen}
          onClose={closeModal}
        />
      )}
    </section>
  );
}
