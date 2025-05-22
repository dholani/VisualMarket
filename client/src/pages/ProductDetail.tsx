import { useEffect, useState } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Helmet } from "react-helmet";
import { Button } from "@/components/ui/button";
import ProgressiveImage from "@/components/ProgressiveImage";
import TrendingProducts from "@/components/TrendingProducts";
import { Skeleton } from "@/components/ui/skeleton";

export default function ProductDetail() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const [isFavorite, setIsFavorite] = useState(false);
  
  const { data, isLoading, error } = useQuery({
    queryKey: [`/api/products/${id}`],
  });
  
  const product = data?.product;
  
  // Redirect to home if product not found
  useEffect(() => {
    if (error) {
      setLocation("/");
    }
  }, [error, setLocation]);
  
  if (isLoading || !product) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row gap-8">
            <div className="md:w-1/2">
              <Skeleton className="w-full h-96 rounded-lg" />
            </div>
            <div className="md:w-1/2">
              <Skeleton className="h-8 w-24 mb-2" />
              <Skeleton className="h-10 w-3/4 mb-4" />
              <Skeleton className="h-8 w-1/3 mb-4" />
              <Skeleton className="h-4 w-full mb-2" />
              <Skeleton className="h-4 w-full mb-2" />
              <Skeleton className="h-4 w-2/3 mb-6" />
              <Skeleton className="h-12 w-full mb-4" />
              <Skeleton className="h-12 w-full" />
            </div>
          </div>
        </div>
      </div>
    );
  }
  
  const toggleFavorite = () => {
    setIsFavorite(!isFavorite);
  };
  
  const handleBuyNow = () => {
    window.open(product.affiliateLink, "_blank", "noopener,noreferrer");
  };
  
  return (
    <>
      <Helmet>
        <title>{product.title} - VisualFind</title>
        <meta name="description" content={product.description || `${product.title} available at ${product.source}`} />
      </Helmet>
      
      <main className="container mx-auto px-4 py-12">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row gap-8">
            <div className="md:w-1/2">
              <div className="bg-white p-4 rounded-lg shadow-sm">
                <ProgressiveImage
                  src={product.imageUrl || "https://via.placeholder.com/600x600?text=No+Image"}
                  alt={product.title}
                  className="w-full h-auto rounded-md"
                />
              </div>
            </div>
            
            <div className="md:w-1/2">
              <div className="bg-white p-6 rounded-lg shadow-sm">
                <div className="mb-4">
                  <span className="inline-block bg-accent text-white text-xs font-bold px-2 py-1 rounded">
                    {product.source}
                  </span>
                </div>
                
                <h1 className="text-2xl md:text-3xl font-bold mb-4">{product.title}</h1>
                
                <div className="mb-6">
                  <span className="text-3xl font-bold text-primary">{product.price}</span>
                </div>
                
                {product.description && (
                  <div className="mb-6">
                    <h3 className="font-semibold mb-2">Product Description</h3>
                    <p className="text-neutral-600">{product.description}</p>
                  </div>
                )}
                
                <div className="flex flex-col space-y-4">
                  <Button
                    size="lg"
                    className="w-full bg-primary hover:bg-primary/90"
                    onClick={handleBuyNow}
                  >
                    Buy Now on {product.source}
                  </Button>
                  
                  <Button
                    variant="outline"
                    size="lg"
                    className={`w-full ${
                      isFavorite
                        ? "bg-primary text-white"
                        : "border-primary text-primary hover:bg-primary hover:text-white"
                    }`}
                    onClick={toggleFavorite}
                  >
                    <span className="material-icons mr-2">
                      {isFavorite ? "favorite" : "favorite_border"}
                    </span>
                    {isFavorite ? "Saved to Favorites" : "Add to Favorites"}
                  </Button>
                </div>
              </div>
            </div>
          </div>
          
          <div className="mt-12">
            <h2 className="text-xl font-bold mb-6">You May Also Like</h2>
            <TrendingProducts />
          </div>
        </div>
      </main>
    </>
  );
}
