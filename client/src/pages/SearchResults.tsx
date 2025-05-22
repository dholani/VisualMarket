import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Helmet } from "react-helmet";
import ProductCard from "@/components/ProductCard";
import ProductDetailModal from "@/components/ProductDetailModal";
import RecentSearches from "@/components/RecentSearches";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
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

export default function SearchResults() {
  const [location] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSearchActive, setIsSearchActive] = useState(false);
  
  // Get search query from URL if present
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const query = params.get("q");
    if (query) {
      setSearchTerm(query);
      setIsSearchActive(true);
    }
  }, [location]);
  
  // Query products based on search term
  const { 
    data, 
    isLoading, 
    error,
    refetch
  } = useQuery({
    queryKey: ['/api/search', { q: searchTerm }],
    enabled: isSearchActive,
  });
  
  const products = data?.products || [];
  
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      setIsSearchActive(true);
      refetch();
      
      // Update URL without navigation
      const url = new URL(window.location.href);
      url.searchParams.set("q", searchTerm);
      window.history.pushState({}, "", url);
    }
  };
  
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
        <title>{searchTerm ? `${searchTerm} - Search Results` : "Search Products - VisualFind"}</title>
        <meta name="description" content={searchTerm ? `Search results for ${searchTerm} - Visual product search across multiple affiliate stores.` : "Search for products visually across multiple affiliate stores."} />
      </Helmet>
      
      <main className="container mx-auto px-4 py-6">
        <div className="mb-8">
          <h1 className="text-2xl md:text-3xl font-bold mb-6">Search Products</h1>
          
          <form onSubmit={handleSearch} className="flex gap-2 max-w-2xl">
            <Input
              type="text"
              placeholder="Search for products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1"
            />
            <Button type="submit" className="bg-primary text-white">
              <span className="material-icons mr-2">search</span>
              Search
            </Button>
          </form>
        </div>
        
        <RecentSearches />
        
        {isSearchActive && (
          <div className="mb-12">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold">
                Search Results {searchTerm ? `for "${searchTerm}"` : ""}
              </h2>
              {products.length > 0 && (
                <p className="text-neutral-600">{products.length} products found</p>
              )}
            </div>
            
            {error ? (
              <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg">
                <p>Failed to load search results. Please try again later.</p>
              </div>
            ) : isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {renderSkeletons()}
              </div>
            ) : products.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {products.map((product: Product) => (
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
            ) : (
              <div className="text-center py-12 bg-white rounded-lg shadow-sm">
                <span className="material-icons text-5xl text-neutral-300">search_off</span>
                <p className="mt-4 text-neutral-600">No products found matching your search</p>
                <p className="text-neutral-500 text-sm mt-2">Try different keywords or upload an image</p>
              </div>
            )}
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
