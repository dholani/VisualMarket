import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import ProgressiveImage from "./ProgressiveImage";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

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

interface ProductDetailModalProps {
  product: Product;
  isOpen: boolean;
  onClose: () => void;
}

export default function ProductDetailModal({
  product,
  isOpen,
  onClose,
}: ProductDetailModalProps) {
  const { toast } = useToast();
  const [isFavorite, setIsFavorite] = useState(false);

  // Fetch similar products based on category
  const { data, isLoading } = useQuery({
    queryKey: ['/api/products', { category: product.category, limit: 3 }],
    enabled: isOpen, // Only fetch when modal is open
  });

  const similarProducts = data?.products?.filter((p: Product) => p.id !== product.id).slice(0, 3) || [];

  const toggleFavorite = () => {
    setIsFavorite(!isFavorite);
    
    toast({
      title: isFavorite ? "Removed from favorites" : "Added to favorites",
      description: isFavorite ? "Product removed from your favorites" : "Product added to your favorites",
      duration: 2000,
    });
  };

  const handleVisitStore = () => {
    // Open affiliate link in new tab
    window.open(product.affiliateLink, "_blank", "noopener,noreferrer");
  };

  // Calculate discount if available
  const renderPriceDisplay = () => {
    // Check if price has a strikethrough component (e.g., "$79.99 $129.99")
    const priceParts = product.price.split(' ');
    
    if (priceParts.length > 1 && priceParts[1].startsWith('$')) {
      return (
        <div className="mb-3">
          <span className="text-2xl font-bold">{priceParts[0]}</span>
          <span className="text-sm line-through text-neutral-600 ml-2">{priceParts[1]}</span>
        </div>
      );
    }
    
    return (
      <div className="mb-3">
        <span className="text-2xl font-bold">{product.price}</span>
      </div>
    );
  };

  // Generate source badge with appropriate color
  const getBadgeColor = (source: string) => {
    switch (source.toLowerCase()) {
      case 'amazon':
        return 'bg-accent';
      case 'admitad':
        return 'bg-secondary';
      case 'impact':
        return 'bg-blue-600';
      default:
        return 'bg-primary';
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogClose className="absolute top-4 right-4" />
        </DialogHeader>
        
        <div className="bg-white p-6">
          <div className="flex flex-col md:flex-row gap-6">
            <div className="md:w-1/2">
              <ProgressiveImage
                src={product.imageUrl || "https://via.placeholder.com/400x400?text=No+Image"}
                alt={product.title}
                className="w-full h-auto rounded-lg"
              />
            </div>
            
            <div className="md:w-1/2">
              <span className={`inline-block ${getBadgeColor(product.source)} text-white text-xs font-bold px-2 py-1 rounded mb-2`}>
                {product.source}
              </span>
              
              <h3 className="text-xl font-bold mb-2">{product.title}</h3>
              
              {renderPriceDisplay()}
              
              <div className="mb-4">
                <div className="flex items-center">
                  <div className="flex items-center text-yellow-400">
                    <span className="material-icons">star</span>
                    <span className="material-icons">star</span>
                    <span className="material-icons">star</span>
                    <span className="material-icons">star</span>
                    <span className="material-icons">star_half</span>
                  </div>
                  <span className="text-sm text-neutral-600 ml-2">
                    4.5 (253 reviews)
                  </span>
                </div>
              </div>
              
              {product.description && (
                <p className="text-neutral-600 mb-4 text-sm">
                  {product.description}
                </p>
              )}
              
              <div className="flex flex-col space-y-3">
                <Button
                  className="w-full bg-primary text-white"
                  onClick={handleVisitStore}
                >
                  View on {product.source}
                </Button>
                <Button
                  variant="outline"
                  className={`w-full border ${isFavorite ? 'bg-primary text-white' : 'border-primary text-primary hover:bg-primary hover:text-white'}`}
                  onClick={toggleFavorite}
                >
                  {isFavorite ? 'Saved to Favorites' : 'Save to Favorites'}
                </Button>
              </div>
            </div>
          </div>
          
          <div className="mt-6">
            <h4 className="font-bold mb-3">Similar Products</h4>
            {isLoading ? (
              <div className="grid grid-cols-3 gap-2">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={`skeleton-${i}`} className="bg-neutral-100 rounded-md shimmer h-24"></div>
                ))}
              </div>
            ) : similarProducts.length > 0 ? (
              <div className="grid grid-cols-3 gap-2">
                {similarProducts.map((similarProduct: Product) => (
                  <div 
                    key={similarProduct.id} 
                    className="bg-neutral-100 rounded cursor-pointer"
                    onClick={() => window.location.href = `/product/${similarProduct.id}`}
                  >
                    <ProgressiveImage
                      src={similarProduct.imageUrl || "https://via.placeholder.com/120x120?text=No+Image"}
                      alt={similarProduct.title}
                      className="w-full h-auto rounded"
                    />
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-neutral-500 text-sm">No similar products found</p>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
