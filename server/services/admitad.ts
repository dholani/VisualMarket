import fetch from "node-fetch";
import { InsertProduct } from "@shared/schema";
import { storage } from "../storage";

// Reuses code from the provided Python script
export async function fetchAdmitadProducts(): Promise<InsertProduct[]> {
  try {
    const authHeader = process.env.ADMITAD_AUTH_HEADER || "Basic b2ZvUU96T2tGcUFOUDQxZWY3OXlDa29DSTFBYXlrOk14aEdFUWp3cVRDYjZrQTRzeXBpTTB0WUFVR0VyYw==";
    const apiUrl = 'https://store.admitad.com/api/coupons/website/22/?limit=5';
    
    const headers = {
      "Authorization": authHeader,
      "Content-Type": "application/x-www-form-urlencoded"
    };
    
    const response = await fetch(apiUrl, { headers });
    const data = await response.json();
    
    const products: InsertProduct[] = [];
    
    if (data && data.results) {
      for (const item of data.results) {
        const title = item.name || "Admitad Product";
        const link = item.goto || "";
        
        if (title && link) {
          // Determine category from the item data if available
          let category = "Electronics"; // Default category
          
          if (item.categories && item.categories.length > 0) {
            const categoryName = item.categories[0].name || "";
            
            if (categoryName.toLowerCase().includes("book")) {
              category = "Books";
            } else if (categoryName.toLowerCase().includes("fashion") || 
                      categoryName.toLowerCase().includes("clothing")) {
              category = "Fashion";
            } else if (categoryName.toLowerCase().includes("toy")) {
              category = "Toys";
            } else if (categoryName.toLowerCase().includes("sport")) {
              category = "Sports";
            } else if (categoryName.toLowerCase().includes("beauty")) {
              category = "Beauty";
            } else if (categoryName.toLowerCase().includes("home")) {
              category = "Home";
            }
          }
          
          const imageUrl = item.image_url || "";
          const description = item.description || "";
          const price = item.price || "Check price";
          
          products.push({
            title,
            description,
            price,
            imageUrl,
            sourceUrl: link,
            affiliateLink: link, // In Admitad, the goto URL is already the affiliate link
            source: "Admitad",
            category,
            featureVector: null
          });
        }
      }
    }
    
    return products;
  } catch (error) {
    console.error("Error fetching Admitad products:", error);
    return [];
  }
}
