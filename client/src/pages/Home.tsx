import { useState } from "react";
import { Helmet } from "react-helmet";
import VisualSearchHero from "@/components/VisualSearchHero";
import CategoryNavigation from "@/components/CategoryNavigation";
import TrendingProducts from "@/components/TrendingProducts";
import RecentSearches from "@/components/RecentSearches";
import FeaturedStores from "@/components/FeaturedStores";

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

export default function Home() {
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  
  const handleSearchResults = (products: Product[]) => {
    setSearchResults(products);
    
    // Scroll to the results section
    const resultsSection = document.getElementById("search-results");
    if (resultsSection) {
      resultsSection.scrollIntoView({ behavior: "smooth" });
    }
  };
  
  return (
    <>
      <Helmet>
        <title>VisualFind - Discover Products Visually</title>
        <meta name="description" content="Find products visually across multiple affiliate stores. Upload an image to discover similar items fast." />
      </Helmet>
      
      <main className="container mx-auto px-4 py-6">
        <VisualSearchHero onSearchResults={handleSearchResults} />
        
        {searchResults.length > 0 && (
          <section id="search-results" className="mb-12">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold">Search Results</h2>
              <button
                className="text-primary font-medium hover:underline"
                onClick={() => setSearchResults([])}
              >
                Clear Results
              </button>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {searchResults.map((product) => (
                <div
                  key={product.id}
                  className="bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-md transition-shadow duration-300"
                >
                  <div className="relative pb-[75%] overflow-hidden bg-neutral-100">
                    <img
                      src={product.imageUrl || "https://via.placeholder.com/400x300?text=No+Image"}
                      alt={product.title}
                      className="absolute inset-0 w-full h-full object-cover progressive-img loaded"
                      loading="lazy"
                    />
                    <div className="absolute top-2 right-2">
                      <span className="inline-block bg-accent text-white text-xs font-bold px-2 py-1 rounded">
                        {product.source}
                      </span>
                    </div>
                  </div>
                  
                  <div className="p-4">
                    <h3 className="font-medium mb-1 line-clamp-2 h-12">{product.title}</h3>
                    <div className="flex items-center justify-between mt-2">
                      <span className="font-bold text-lg">{product.price}</span>
                      <button className="text-primary hover:text-secondary">
                        <span className="material-icons">favorite_border</span>
                      </button>
                    </div>
                    <button className="mt-3 w-full bg-primary text-white py-2 rounded hover:bg-opacity-90 transition-colors">
                      View Details
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
        
        <CategoryNavigation />
        <TrendingProducts />
        <RecentSearches />
        <FeaturedStores />
      </main>
    </>
  );
}
