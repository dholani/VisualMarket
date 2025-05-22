import { useState } from "react";
import { useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Helmet } from "react-helmet";
import ProductCard from "@/components/ProductCard";
import ProductDetailModal from "@/components/ProductDetailModal";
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

export default function CategoryPage() {
  const { category } = useParams();
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Get category list to find the display name
  const { data: categoriesData } = useQuery({
    queryKey: ['/api/categories'],
  });
  
  const categories = categoriesData?.categories || [];
  const categoryDisplayName = categories.find(
    (c: any) => c.name.toLowerCase() === category.toLowerCase()
  )?.name || category;
  
  // Get products for this category
  const { data, isLoading, error } = useQuery({
    queryKey: ['/api/products', { category: category === "all" ? undefined : category }],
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
    return Array.from({ length: 8 }).map((_, index) => (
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
  
  return (
    <>
      <Helmet>
        <title>{categoryDisplayName} Products - VisualFind</title>
        <meta name="description" content={`Discover ${categoryDisplayName} products across multiple affiliate stores. Visual search enabled.`} />
      </Helmet>
      
      <main className="container mx-auto px-4 py-6">
        <div className="mb-8">
          <h1 className="text-2xl md:text-3xl font-bold">{categoryDisplayName === "all" ? "All Products" : `${categoryDisplayName} Products`}</h1>
          <p className="text-neutral-600 mt-2">Discover great deals from multiple affiliate stores</p>
        </div>
        
        {error ? (
          <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg">
            <p>Failed to load products. Please try again later.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {isLoading
              ? renderSkeletons()
              : products.length > 0 
                ? products.map((product: Product) => (
                    <ProductCard
                      key={product.id}
                      id={product.id}
                      title={product.title}
                      price={product.price}
                      imageUrl={product.imageUrl}
                      source={product.source}
                      onViewDetails={() => handleViewDetails(product)}
                    />
                  ))
                : (
                  <div className="col-span-full text-center py-12">
                    <span className="material-icons text-5xl text-neutral-300">search_off</span>
                    <p className="mt-4 text-neutral-600">No products found in this category</p>
                  </div>
                )
            }
          </div>
        )}
        
        {selectedProduct && (
          <ProductDetailModal
            product={selectedProduct}
            isOpen={isModalOpen}
            onClose={closeModal}
          />
        )}
      </main>
    </>
  );
}
