import { useRef, useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

interface Category {
  id: number;
  name: string;
  icon: string;
  active: boolean;
}

export default function CategoryNavigation() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollPosition, setScrollPosition] = useState(0);
  const [maxScroll, setMaxScroll] = useState(0);

  const { data: categoriesData, isLoading, error } = useQuery({
    queryKey: ['/api/categories'],
  });

  const categories = categoriesData?.categories || [];

  // Calculate maximum scroll position
  useEffect(() => {
    if (containerRef.current) {
      const { scrollWidth, clientWidth } = containerRef.current;
      setMaxScroll(scrollWidth - clientWidth);
    }
  }, [categories, containerRef.current?.clientWidth]);

  const handleScrollLeft = () => {
    if (containerRef.current) {
      containerRef.current.scrollBy({ left: -200, behavior: 'smooth' });
      setScrollPosition(Math.max(0, scrollPosition - 200));
    }
  };

  const handleScrollRight = () => {
    if (containerRef.current) {
      containerRef.current.scrollBy({ left: 200, behavior: 'smooth' });
      setScrollPosition(Math.min(maxScroll, scrollPosition + 200));
    }
  };

  // Update scroll position on scroll
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleScroll = () => {
      setScrollPosition(container.scrollLeft);
    };

    container.addEventListener('scroll', handleScroll);
    return () => container.removeEventListener('scroll', handleScroll);
  }, []);

  if (error) {
    return (
      <section className="mb-8">
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg">
          <p>Failed to load categories. Please try again later.</p>
        </div>
      </section>
    );
  }

  return (
    <section className="mb-8">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold">Browse Categories</h2>
        <div className="flex space-x-2">
          <Button 
            variant="outline" 
            size="icon" 
            onClick={handleScrollLeft}
            disabled={scrollPosition <= 0}
            aria-label="Scroll left"
          >
            <span className="material-icons">chevron_left</span>
          </Button>
          <Button 
            variant="outline" 
            size="icon" 
            onClick={handleScrollRight}
            disabled={scrollPosition >= maxScroll}
            aria-label="Scroll right"
          >
            <span className="material-icons">chevron_right</span>
          </Button>
        </div>
      </div>
      
      <div className="relative">
        <div 
          className="overflow-x-auto flex space-x-4 pb-2 hide-scrollbar" 
          ref={containerRef}
        >
          {isLoading ? (
            // Loading skeletons
            Array.from({ length: 7 }).map((_, index) => (
              <div className="flex-shrink-0" key={`skeleton-${index}`}>
                <Skeleton className="w-24 h-24 rounded-lg" />
              </div>
            ))
          ) : (
            // Actual categories
            categories.map((category: Category) => (
              <div className="flex-shrink-0" key={category.id}>
                <Link href={`/category/${category.name.toLowerCase()}`}>
                  <div className="bg-white rounded-lg shadow-sm p-3 flex flex-col items-center w-24 h-24 justify-center cursor-pointer hover:shadow-md transition-shadow">
                    <span className="material-icons text-primary mb-2">{category.icon}</span>
                    <span className="text-sm font-medium text-center">{category.name}</span>
                  </div>
                </Link>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
