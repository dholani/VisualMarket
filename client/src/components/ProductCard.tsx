import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import ProgressiveImage from "./ProgressiveImage";
import { useToast } from "@/hooks/use-toast";

interface ProductCardProps {
  id: number;
  title: string;
  price: string;
  imageUrl: string;
  source: string;
  onViewDetails: () => void;
}

export default function ProductCard({
  id,
  title,
  price,
  imageUrl,
  source,
  onViewDetails
}: ProductCardProps) {
  const [isFavorite, setIsFavorite] = useState(false);
  const { toast } = useToast();

  const toggleFavorite = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsFavorite(!isFavorite);
    
    toast({
      title: isFavorite ? "Removed from favorites" : "Added to favorites",
      description: isFavorite ? "Product removed from your favorites" : "Product added to your favorites",
      duration: 2000
    });
  };

  // Determine source badge color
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

  // Generate a low-res placeholder URL (in real app, would use a thumbnail)
  const lowResUrl = imageUrl ? `${imageUrl}?w=10` : '';

  return (
    <div className="bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-md transition-shadow duration-300">
      <div className="relative pb-[75%] overflow-hidden bg-neutral-100">
        <ProgressiveImage
          src={imageUrl || "https://via.placeholder.com/400x300?text=No+Image"}
          lowResSrc={lowResUrl}
          alt={title}
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute top-2 right-2">
          <span className={`inline-block ${getBadgeColor(source)} text-white text-xs font-bold px-2 py-1 rounded`}>
            {source}
          </span>
        </div>
      </div>
      
      <div className="p-4">
        <h3 className="font-medium mb-1 line-clamp-2 h-12">{title}</h3>
        <div className="flex items-center justify-between mt-2">
          <span className="font-bold text-lg">{price}</span>
          <Button
            variant="ghost"
            size="icon"
            className="text-primary hover:text-secondary"
            onClick={toggleFavorite}
            aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
          >
            <span className="material-icons">
              {isFavorite ? "favorite" : "favorite_border"}
            </span>
          </Button>
        </div>
        <Button
          className="mt-3 w-full bg-primary text-white hover:bg-opacity-90 transition-colors"
          onClick={onViewDetails}
        >
          View Details
        </Button>
      </div>
    </div>
  );
}
