import { useState, useRef, useCallback, ChangeEvent } from "react";
import { Button } from "@/components/ui/button";
import { useVisualSearch } from "@/hooks/use-visual-search";
import { useToast } from "@/hooks/use-toast";

interface VisualSearchHeroProps {
  onSearchResults: (products: any[]) => void;
}

export default function VisualSearchHero({ onSearchResults }: VisualSearchHeroProps) {
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const { searchByImage, isSearching } = useVisualSearch();

  // Handle file selection
  const handleFileChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    
    if (!file) return;
    
    // Validate file type
    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      toast({
        title: "Invalid file type",
        description: "Please select a JPEG, PNG, or WebP image.",
        variant: "destructive"
      });
      return;
    }
    
    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Please select an image under 5MB.",
        variant: "destructive"
      });
      return;
    }
    
    setSelectedImage(file);
    
    // Create preview URL
    const reader = new FileReader();
    reader.onload = (e) => {
      setImagePreview(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  }, [toast]);

  // Handle drop zone click
  const handleDropZoneClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  // Handle remove image
  const handleRemoveImage = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedImage(null);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, []);

  // Handle search button click
  const handleSearch = useCallback(async () => {
    if (!selectedImage) return;
    
    try {
      const results = await searchByImage(selectedImage);
      onSearchResults(results);
    } catch (error) {
      toast({
        title: "Search failed",
        description: "There was an error processing your image. Please try again.",
        variant: "destructive"
      });
    }
  }, [selectedImage, searchByImage, onSearchResults, toast]);

  return (
    <section className="mb-12">
      <div className="bg-white rounded-xl p-6 md:p-8 shadow-sm">
        <div className="text-center mb-8">
          <h1 className="text-2xl md:text-3xl font-bold mb-2">Find Products Visually</h1>
          <p className="text-neutral-600 max-w-2xl mx-auto">
            Upload an image to discover similar products across multiple stores - faster than typing a search query.
          </p>
        </div>
        
        <div 
          className="visual-search-zone rounded-lg p-8 cursor-pointer text-center"
          onClick={handleDropZoneClick}
        >
          {!imagePreview ? (
            <div className="flex flex-col items-center">
              <span className="material-icons text-primary text-5xl mb-4">cloud_upload</span>
              <h3 className="font-medium text-lg mb-2">Drop an image here</h3>
              <p className="text-neutral-600 text-sm mb-4">or click to browse files</p>
              <Button className="bg-primary text-white hover:bg-opacity-90 transition-colors">
                Browse Files
              </Button>
              <input
                type="file"
                className="hidden"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                ref={fileInputRef}
              />
            </div>
          ) : (
            <div className="mt-4">
              <div className="relative w-48 h-48 mx-auto">
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="w-full h-full object-contain rounded-md"
                />
                <Button
                  variant="outline"
                  size="icon"
                  className="absolute top-2 right-2 bg-white rounded-full p-1 shadow-md"
                  onClick={handleRemoveImage}
                >
                  <span className="material-icons text-destructive">close</span>
                </Button>
              </div>
              <Button
                className="mt-4 bg-secondary text-white hover:bg-opacity-90 transition-colors"
                onClick={handleSearch}
                disabled={isSearching}
              >
                {isSearching ? (
                  <>
                    <span className="material-icons animate-spin mr-2">refresh</span>
                    Searching...
                  </>
                ) : (
                  'Search Similar Products'
                )}
              </Button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
