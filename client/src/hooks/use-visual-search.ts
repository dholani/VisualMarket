import { useState } from "react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { compressImage } from "@/lib/image-processing";

export function useVisualSearch() {
  const [isSearching, setIsSearching] = useState(false);

  // Function to search products by image
  const searchByImage = async (image: File) => {
    try {
      setIsSearching(true);

      // Compress the image before uploading
      const compressedImage = await compressImage(image);
      
      // Create form data for the image upload
      const formData = new FormData();
      formData.append("image", compressedImage);
      
      // If user is logged in, add userId for search history
      // For demo, we'll use a mock userId
      formData.append("userId", "1");
      
      // Send the image to the server for visual search
      const response = await fetch("/api/visual-search", {
        method: "POST",
        body: formData,
        credentials: "include"
      });
      
      if (!response.ok) {
        throw new Error("Visual search request failed");
      }
      
      const data = await response.json();
      
      // Invalidate search history queries to refresh the data
      queryClient.invalidateQueries({ queryKey: ['/api/search-history'] });
      
      return data.products;
    } finally {
      setIsSearching(false);
    }
  };

  return {
    searchByImage,
    isSearching
  };
}
