import fetch from "node-fetch";
import { InsertProduct } from "@shared/schema";
import { storage } from "../storage";

// Reuses code from the provided Python script
export async function fetchImpactProducts(): Promise<InsertProduct[]> {
  try {
    const accountSid = process.env.IMPACT_ACCOUNT_SID || "IRhWuVCtRx6j4647173VwyS9Ywbxgw7WA1";
    const authToken = process.env.IMPACT_AUTH_TOKEN || "nnyNVxsKYTNt_GGsAhQ45UpikU~iNEBy";
    const partnerId = process.env.IMPACT_PARTNER_ID || "4647173";
    
    const url = `https://api.impact.com/Mediapartners/${partnerId}/ProductFeeds`;
    
    // Create Basic Auth header
    const auth = Buffer.from(`${accountSid}:${authToken}`).toString('base64');
    const headers = {
      'Authorization': `Basic ${auth}`,
      'Content-Type': 'application/json'
    };
    
    const response = await fetch(url, { headers });
    
    if (!response.ok) {
      throw new Error(`Impact API error: ${response.status} ${response.statusText}`);
    }
    
    const data = await response.json();
    const products: InsertProduct[] = [];
    
    if (data && data.ProductFeeds) {
      for (const item of data.ProductFeeds.slice(0, 5)) {
        const title = item.Name || "Impact Product";
        const link = item.TrackingLink || item.DestinationURL || "";
        
        if (link) {
          // Determine category based on Category field or title
          let category = "Electronics"; // Default category
          
          if (item.Category) {
            const categoryName = item.Category;
            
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
          
          const imageUrl = item.ImageLink || "";
          const description = item.Description || "";
          const price = item.Price ? `$${item.Price}` : "Check price";
          
          products.push({
            title,
            description,
            price,
            imageUrl,
            sourceUrl: item.DestinationURL || link,
            affiliateLink: link,
            source: "Impact",
            category,
            featureVector: null
          });
        }
      }
    }
    
    return products;
  } catch (error) {
    console.error("Error fetching Impact products:", error);
    return [];
  }
}
