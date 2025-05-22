import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import ProgressiveImage from "./ProgressiveImage";

interface SearchHistory {
  id: number;
  userId: number;
  searchQuery?: string;
  imageUrl?: string;
  timestamp: string;
}

export default function RecentSearches() {
  // In a real app, this would come from auth state
  const userId = 1; // Mock user ID for demo
  const { toast } = useToast();

  const { 
    data, 
    isLoading, 
    error,
    refetch
  } = useQuery({
    queryKey: ['/api/search-history', { userId }],
  });

  const searchHistory = data?.searchHistory || [];

  const handleClearHistory = async () => {
    try {
      await apiRequest('DELETE', `/api/search-history?userId=${userId}`);
      toast({
        title: 'History cleared',
        description: 'Your search history has been cleared successfully.'
      });
      refetch();
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to clear search history. Please try again.',
        variant: 'destructive'
      });
    }
  };

  // Format the timestamp to relative time
  const formatRelativeTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
      return 'Today';
    } else if (diffDays === 1) {
      return 'Yesterday';
    } else if (diffDays < 7) {
      return `${diffDays} days ago`;
    } else {
      return `${Math.floor(diffDays / 7)} weeks ago`;
    }
  };

  // If no search history, don't show the component
  if (searchHistory.length === 0 && !isLoading) {
    return null;
  }

  return (
    <section className="mb-12">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold">Your Recent Searches</h2>
        <Button 
          variant="ghost"
          className="text-primary font-medium hover:underline"
          onClick={handleClearHistory}
          disabled={isLoading || searchHistory.length === 0}
        >
          Clear History
        </Button>
      </div>
      
      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={`skeleton-${index}`} className="bg-white rounded-lg shadow-sm">
              <div className="pb-[100%] bg-neutral-100 shimmer"></div>
              <div className="p-3">
                <div className="h-4 shimmer rounded w-3/4 mx-auto mb-2"></div>
                <div className="h-3 shimmer rounded w-1/2 mx-auto"></div>
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg">
          <p>Failed to load search history. Please try again later.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {searchHistory.map((search: SearchHistory) => (
            <div 
              key={search.id} 
              className="bg-white rounded-lg shadow-sm cursor-pointer hover:shadow-md transition-shadow"
            >
              <div className="relative pb-[100%] overflow-hidden bg-neutral-100">
                {search.imageUrl ? (
                  <ProgressiveImage 
                    src={search.imageUrl} 
                    alt={search.searchQuery || "Image search"} 
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center bg-neutral-100">
                    <span className="material-icons text-neutral-400">search</span>
                  </div>
                )}
              </div>
              <div className="p-3">
                <p className="text-sm font-medium text-center">
                  {search.searchQuery || "Image Search"}
                </p>
                <p className="text-xs text-neutral-600 text-center">
                  {formatRelativeTime(search.timestamp)}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
