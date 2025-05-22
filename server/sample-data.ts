import { storage } from "./storage";
import { InsertProduct } from "@shared/schema";

// Sample product data for demonstration
export async function loadSampleProducts() {
  console.log("Loading sample products...");
  
  const sampleProducts: InsertProduct[] = [
    // Electronics category
    {
      title: "Premium Wireless Headphones",
      description: "Noise-cancelling wireless headphones with 30-hour battery life and immersive sound quality.",
      price: "$149.99",
      imageUrl: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=600&q=80",
      sourceUrl: "https://www.amazon.com/headphones",
      affiliateLink: "https://www.amazon.com/headphones?tag=bestcollec00b-20",
      source: "Amazon",
      category: "Electronics",
      featureVector: null
    },
    {
      title: "Smart 4K TV 55-inch",
      description: "Ultra HD Smart TV with voice control and built-in streaming apps.",
      price: "$499.95 $649.99",
      imageUrl: "https://images.unsplash.com/photo-1593305841991-05c297ba4575?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=600&q=80",
      sourceUrl: "https://www.amazon.com/tv",
      affiliateLink: "https://www.amazon.com/tv?tag=bestcollec00b-20",
      source: "Amazon",
      category: "Electronics",
      featureVector: null
    },
    {
      title: "Pro Digital Camera Kit",
      description: "24MP digital camera with 4K video recording and additional lenses.",
      price: "$899.00",
      imageUrl: "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=600&q=80",
      sourceUrl: "https://www.amazon.com/camera",
      affiliateLink: "https://www.amazon.com/camera?tag=bestcollec00b-20",
      source: "Amazon",
      category: "Electronics",
      featureVector: null
    },
    
    // Fashion category
    {
      title: "Leather Crossbody Bag",
      description: "Genuine leather crossbody bag with adjustable strap and multiple compartments.",
      price: "$79.99",
      imageUrl: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=600&q=80",
      sourceUrl: "https://www.impact.com/products/bag",
      affiliateLink: "https://www.impact.com/products/bag?pid=4647173",
      source: "Impact",
      category: "Fashion",
      featureVector: null
    },
    {
      title: "Classic Denim Jacket",
      description: "Versatile denim jacket that matches any casual outfit.",
      price: "$59.95",
      imageUrl: "https://images.unsplash.com/photo-1611312449408-fcece27cdbb7?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=600&q=80",
      sourceUrl: "https://www.impact.com/products/jacket",
      affiliateLink: "https://www.impact.com/products/jacket?pid=4647173",
      source: "Impact",
      category: "Fashion",
      featureVector: null
    },
    {
      title: "Running Shoes",
      description: "Lightweight running shoes with supportive cushioning and breathable design.",
      price: "$89.00",
      imageUrl: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=600&q=80",
      sourceUrl: "https://www.admitad.com/products/shoes",
      affiliateLink: "https://www.admitad.com/products/shoes?pid=auth",
      source: "Admitad",
      category: "Fashion",
      featureVector: null
    },
    
    // Home category
    {
      title: "Modern Coffee Table",
      description: "Sleek, minimalist coffee table with tempered glass top and wooden legs.",
      price: "$199.99",
      imageUrl: "https://images.unsplash.com/photo-1631679706909-1844bbd07221?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=600&q=80",
      sourceUrl: "https://www.amazon.com/furniture",
      affiliateLink: "https://www.amazon.com/furniture?tag=bestcollec00b-20",
      source: "Amazon",
      category: "Home",
      featureVector: null
    },
    {
      title: "Ceramic Tableware Set",
      description: "16-piece ceramic tableware set in muted colors for everyday elegance.",
      price: "$129.00 $149.99",
      imageUrl: "https://images.unsplash.com/photo-1610701596061-2ecf227e85b2?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=600&q=80",
      sourceUrl: "https://www.admitad.com/products/tableware",
      affiliateLink: "https://www.admitad.com/products/tableware?pid=auth",
      source: "Admitad",
      category: "Home",
      featureVector: null
    },
    
    // Sports category
    {
      title: "Yoga Mat & Block Set",
      description: "Non-slip yoga mat with alignment lines and supportive foam blocks.",
      price: "$45.99",
      imageUrl: "https://images.unsplash.com/photo-1592432678016-e910b452f9a2?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=600&q=80",
      sourceUrl: "https://www.impact.com/products/yoga",
      affiliateLink: "https://www.impact.com/products/yoga?pid=4647173",
      source: "Impact",
      category: "Sports",
      featureVector: null
    },
    {
      title: "Portable Fitness Tracker",
      description: "Advanced fitness tracker with heart rate monitoring and sleep analysis.",
      price: "$79.95",
      imageUrl: "https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=600&q=80",
      sourceUrl: "https://www.amazon.com/tracker",
      affiliateLink: "https://www.amazon.com/tracker?tag=bestcollec00b-20",
      source: "Amazon",
      category: "Sports",
      featureVector: null
    },
    
    // Books category
    {
      title: "Bestselling Fiction Novel",
      description: "Award-winning novel exploring themes of family, connection, and identity.",
      price: "$24.99",
      imageUrl: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=600&q=80",
      sourceUrl: "https://www.amazon.com/books",
      affiliateLink: "https://www.amazon.com/books?tag=bestcollec00b-20",
      source: "Amazon",
      category: "Books",
      featureVector: null
    },
    {
      title: "Personal Growth & Development Book",
      description: "Life-changing strategies for personal and professional development from a world-renowned author.",
      price: "$19.99",
      imageUrl: "https://images.unsplash.com/photo-1512820790803-83ca734da794?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=600&q=80",
      sourceUrl: "https://www.admitad.com/products/books",
      affiliateLink: "https://www.admitad.com/products/books?pid=auth",
      source: "Admitad",
      category: "Books",
      featureVector: null
    },
    
    // Beauty category
    {
      title: "Organic Skincare Set",
      description: "Complete skincare set with cleanser, toner, serum, and moisturizer made from organic ingredients.",
      price: "$99.00",
      imageUrl: "https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=600&q=80",
      sourceUrl: "https://www.impact.com/products/skincare",
      affiliateLink: "https://www.impact.com/products/skincare?pid=4647173",
      source: "Impact",
      category: "Beauty",
      featureVector: null
    },
    {
      title: "Premium Makeup Palette",
      description: "Versatile makeup palette with 24 highly pigmented eyeshadows for endless looks.",
      price: "$59.50 $75.00",
      imageUrl: "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=600&q=80",
      sourceUrl: "https://www.admitad.com/products/makeup",
      affiliateLink: "https://www.admitad.com/products/makeup?pid=auth",
      source: "Admitad",
      category: "Beauty",
      featureVector: null
    },
    
    // Toys category
    {
      title: "Educational STEM Building Set",
      description: "Creative building set that teaches engineering and problem-solving skills while playing.",
      price: "$39.99",
      imageUrl: "https://images.unsplash.com/photo-1558060370-d644485927b2?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=600&q=80",
      sourceUrl: "https://www.amazon.com/toys",
      affiliateLink: "https://www.amazon.com/toys?tag=bestcollec00b-20",
      source: "Amazon",
      category: "Toys",
      featureVector: null
    },
    {
      title: "Interactive Electronic Pet",
      description: "Lifelike electronic pet that responds to touch, sound, and motion.",
      price: "$29.95",
      imageUrl: "https://images.unsplash.com/photo-1563901935883-cb9cc1e95255?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=600&q=80",
      sourceUrl: "https://www.admitad.com/products/toys",
      affiliateLink: "https://www.admitad.com/products/toys?pid=auth",
      source: "Admitad",
      category: "Toys",
      featureVector: null
    }
  ];
  
  // Add products to storage
  let addedCount = 0;
  for (const product of sampleProducts) {
    await storage.createProduct(product);
    addedCount++;
  }
  
  console.log(`Added ${addedCount} sample products.`);
  return addedCount;
}