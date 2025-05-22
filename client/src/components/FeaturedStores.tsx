import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";

interface AffiliateSetting {
  id: number;
  name: string;
  active: boolean;
}

export default function FeaturedStores() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['/api/affiliate-settings'],
  });

  const settings = data?.settings || [];
  
  // Filter active settings
  const activeSettings = settings.filter((setting: AffiliateSetting) => setting.active);

  // Additional stores to display
  const additionalStores = [
    { name: "Walmart" },
    { name: "Target" },
    { name: "Best Buy" },
    { name: "Nike" },
    { name: "Apple" }
  ];

  // Combine active affiliate settings with additional stores
  const allStores = [...activeSettings, ...additionalStores];

  if (error) {
    return (
      <section className="mb-12">
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg">
          <p>Failed to load featured stores. Please try again later.</p>
        </div>
      </section>
    );
  }

  return (
    <section className="mb-12">
      <h2 className="text-xl font-bold mb-6">Featured Affiliate Stores</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {isLoading ? (
          // Loading skeletons
          Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={`skeleton-${index}`} className="h-24 rounded-lg" />
          ))
        ) : (
          // Store items
          allStores.slice(0, 6).map((store, index) => (
            <div
              key={`store-${store.name}-${index}`}
              className="bg-white rounded-lg shadow-sm p-4 flex items-center justify-center h-24 hover:shadow-md transition-shadow cursor-pointer"
            >
              <span className="font-medium">{store.name}</span>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
