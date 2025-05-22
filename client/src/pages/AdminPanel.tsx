import { useState } from "react";
import { Helmet } from "react-helmet";
import { useQuery } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle, RefreshCw } from "lucide-react";

interface AffiliateSetting {
  id: number;
  name: string;
  active: boolean;
  hasApiKey: boolean;
  hasSecret: boolean;
  hasAccountId: boolean;
  hasAffiliateTag: boolean;
}

interface RefreshStats {
  amazon: number;
  admitad: number;
  impact: number;
}

export default function AdminPanel() {
  const { toast } = useToast();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [refreshStats, setRefreshStats] = useState<RefreshStats | null>(null);

  // Fetch affiliate settings
  const { 
    data: settingsData, 
    isLoading: isLoadingSettings, 
    error: settingsError 
  } = useQuery({
    queryKey: ['/api/affiliate-settings'],
  });

  const settings: AffiliateSetting[] = settingsData?.settings || [];

  // Toggle affiliate source active status
  const toggleSourceActive = async (id: number, currentActive: boolean) => {
    try {
      await apiRequest('PATCH', `/api/affiliate-settings/${id}`, {
        active: !currentActive
      });
      
      toast({
        title: "Settings updated",
        description: `Affiliate source has been ${!currentActive ? 'activated' : 'deactivated'}.`,
      });
      
      // Refresh data
      queryClient.invalidateQueries({ queryKey: ['/api/affiliate-settings'] });
    } catch (error) {
      toast({
        title: "Update failed",
        description: "Failed to update affiliate settings. Please try again.",
        variant: "destructive"
      });
    }
  };

  // Refresh product data from all sources
  const refreshProducts = async () => {
    try {
      setIsRefreshing(true);
      setRefreshStats(null);
      
      const response = await apiRequest('POST', '/api/refresh-products');
      const data = await response.json();
      
      setRefreshStats({
        amazon: data.results.amazon,
        admitad: data.results.admitad,
        impact: data.results.impact
      });
      
      toast({
        title: "Products refreshed",
        description: "Product data has been updated successfully.",
      });
      
      // Invalidate product queries to show new data
      queryClient.invalidateQueries({ queryKey: ['/api/products'] });
    } catch (error) {
      toast({
        title: "Refresh failed",
        description: "Failed to refresh product data. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsRefreshing(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Admin Panel - VisualFind</title>
        <meta name="description" content="Admin panel for managing affiliate settings and product data." />
      </Helmet>
      
      <main className="container mx-auto px-4 py-6">
        <div className="mb-8">
          <h1 className="text-2xl md:text-3xl font-bold">Admin Panel</h1>
          <p className="text-neutral-600 mt-2">Manage affiliate sources and product data</p>
        </div>
        
        <Tabs defaultValue="sources" className="mb-8">
          <TabsList>
            <TabsTrigger value="sources">Affiliate Sources</TabsTrigger>
            <TabsTrigger value="products">Product Management</TabsTrigger>
          </TabsList>
          
          <TabsContent value="sources" className="mt-6">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {isLoadingSettings ? (
                // Loading skeletons
                Array.from({ length: 3 }).map((_, index) => (
                  <Card key={`skeleton-${index}`}>
                    <CardHeader>
                      <Skeleton className="h-8 w-32 mb-2" />
                      <Skeleton className="h-4 w-full" />
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-3/4" />
                        <Skeleton className="h-4 w-1/2" />
                      </div>
                    </CardContent>
                    <CardFooter>
                      <Skeleton className="h-8 w-20" />
                    </CardFooter>
                  </Card>
                ))
              ) : settingsError ? (
                <div className="col-span-full">
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Error</AlertTitle>
                    <AlertDescription>
                      Failed to load affiliate settings. Please try refreshing the page.
                    </AlertDescription>
                  </Alert>
                </div>
              ) : (
                // Affiliate source cards
                settings.map((setting) => (
                  <Card key={setting.id}>
                    <CardHeader>
                      <CardTitle className="flex items-center justify-between">
                        {setting.name}
                        <Switch 
                          checked={setting.active} 
                          onCheckedChange={() => toggleSourceActive(setting.id, setting.active)}
                        />
                      </CardTitle>
                      <CardDescription>
                        {setting.active ? 'Active' : 'Inactive'} affiliate source
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-1 text-sm">
                        <div className="flex justify-between">
                          <span className="text-neutral-600">API Key:</span>
                          <span className={setting.hasApiKey ? "text-green-600" : "text-red-600"}>
                            {setting.hasApiKey ? "Configured" : "Missing"}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-neutral-600">Secret:</span>
                          <span className={setting.hasSecret ? "text-green-600" : "text-red-600"}>
                            {setting.hasSecret ? "Configured" : "Missing"}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-neutral-600">Account ID:</span>
                          <span className={setting.hasAccountId ? "text-green-600" : "text-red-600"}>
                            {setting.hasAccountId ? "Configured" : "Missing"}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-neutral-600">Affiliate Tag:</span>
                          <span className={setting.hasAffiliateTag ? "text-green-600" : "text-red-600"}>
                            {setting.hasAffiliateTag ? "Configured" : "Missing"}
                          </span>
                        </div>
                      </div>
                    </CardContent>
                    <CardFooter>
                      <Button variant="outline" size="sm" className="text-primary">
                        Edit Credentials
                      </Button>
                    </CardFooter>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>
          
          <TabsContent value="products" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Product Refresh</CardTitle>
                <CardDescription>
                  Update product data from all configured affiliate sources
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
                  <div>
                    <p className="text-neutral-600 mb-2">
                      This action will fetch the latest products from all active affiliate sources and update the database.
                    </p>
                    <p className="text-neutral-600 text-sm">
                      It may take a few moments depending on the number of sources.
                    </p>
                  </div>
                  <Button 
                    onClick={refreshProducts} 
                    disabled={isRefreshing || isLoadingSettings}
                    className="min-w-[150px]"
                  >
                    {isRefreshing ? (
                      <>
                        <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                        Refreshing...
                      </>
                    ) : (
                      <>
                        <RefreshCw className="mr-2 h-4 w-4" />
                        Refresh Products
                      </>
                    )}
                  </Button>
                </div>
                
                {/* Show refresh stats if available */}
                {refreshStats && (
                  <div className="mt-6 p-4 bg-neutral-50 rounded-md">
                    <h3 className="font-medium mb-2">Refresh Results:</h3>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="bg-white p-3 rounded shadow-sm">
                        <p className="text-center font-bold text-lg text-primary">{refreshStats.amazon}</p>
                        <p className="text-center text-sm text-neutral-600">Amazon Products</p>
                      </div>
                      <div className="bg-white p-3 rounded shadow-sm">
                        <p className="text-center font-bold text-lg text-secondary">{refreshStats.admitad}</p>
                        <p className="text-center text-sm text-neutral-600">Admitad Products</p>
                      </div>
                      <div className="bg-white p-3 rounded shadow-sm">
                        <p className="text-center font-bold text-lg text-blue-600">{refreshStats.impact}</p>
                        <p className="text-center text-sm text-neutral-600">Impact Products</p>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
            
            <div className="grid md:grid-cols-2 gap-6 mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Storage Statistics</CardTitle>
                  <CardDescription>
                    Current product data storage overview
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-neutral-600">Total Products:</span>
                      <span className="font-medium">243</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-neutral-600">Amazon Products:</span>
                      <span className="font-medium">102</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-neutral-600">Admitad Products:</span>
                      <span className="font-medium">86</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-neutral-600">Impact Products:</span>
                      <span className="font-medium">55</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-neutral-600">Last Updated:</span>
                      <span className="text-sm text-neutral-500">{new Date().toLocaleString()}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle>User Activity</CardTitle>
                  <CardDescription>
                    Recent user interaction metrics
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-neutral-600">Visual Searches:</span>
                      <span className="font-medium">18</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-neutral-600">Text Searches:</span>
                      <span className="font-medium">37</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-neutral-600">Product Views:</span>
                      <span className="font-medium">124</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-neutral-600">Affiliate Clicks:</span>
                      <span className="font-medium">42</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-neutral-600">Period:</span>
                      <span className="text-sm text-neutral-500">Last 7 days</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </>
  );
}
