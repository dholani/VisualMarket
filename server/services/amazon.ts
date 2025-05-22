import fetch from "node-fetch";
import { parse as parseHtml } from "node-html-parser";
import { InsertProduct } from "@shared/schema";
import { storage } from "../storage";

// Reuses code from the provided Python script
export async function fetchAmazonProducts(): Promise<InsertProduct[]> {
  try {
    const affiliateTag = process.env.AMAZON_AFFILIATE_TAG || "bestcollec00b-20";
    
    const url = 'https://www.amazon.in/gp/movers-and-shakers';
    const headers = { 'User-Agent': 'Mozilla/5.0' };
    
    const response = await fetch(url, { headers });
    const html = await response.text();
    
    const root = parseHtml(html);
    const productElements = root.querySelectorAll('.zg-item-immersion');
    
    const products: InsertProduct[] = [];
    
    for (const item of productElements.slice(0, 5)) {
      const titleEl = item.querySelector('.p13n-sc-truncate');
      const linkEl = item.querySelector('a.a-link-normal');
      const priceEl = item.querySelector('.p13n-sc-price');
      const imageEl = item.querySelector('img');
      
      if (titleEl && linkEl) {
        const title = titleEl.text.trim();
        const rawLink = `https://www.amazon.in${linkEl.getAttribute('href')?.split('?')[0]}`;
        const affiliateLink = `${rawLink}?tag=${affiliateTag}`;
        
        // Get price if available, otherwise use "Check on Amazon"
        const price = priceEl ? priceEl.text.trim() : "Check on Amazon";
        
        // Get image URL if available
        const imageUrl = imageEl ? imageEl.getAttribute('src') || "" : "";
        
        // Determine category from the title or section
        let category = "Electronics"; // Default category
        
        if (title.toLowerCase().includes("book") || title.toLowerCase().includes("novel")) {
          category = "Books";
        } else if (title.toLowerCase().includes("shirt") || title.toLowerCase().includes("shoe") || title.toLowerCase().includes("dress")) {
          category = "Fashion";
        } else if (title.toLowerCase().includes("toy") || title.toLowerCase().includes("game")) {
          category = "Toys";
        } else if (title.toLowerCase().includes("fitness") || title.toLowerCase().includes("sport")) {
          category = "Sports";
        } else if (title.toLowerCase().includes("beauty") || title.toLowerCase().includes("makeup")) {
          category = "Beauty";
        } else if (title.toLowerCase().includes("kitchen") || title.toLowerCase().includes("furniture")) {
          category = "Home";
        }
        
        products.push({
          title,
          description: "",
          price,
          imageUrl,
          sourceUrl: rawLink,
          affiliateLink,
          source: "Amazon",
          category,
          featureVector: null
        });
      }
    }
    
    return products;
  } catch (error) {
    console.error("Error fetching Amazon products:", error);
    return [];
  }
}
