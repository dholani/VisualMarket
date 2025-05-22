import sharp from "sharp";
import path from "path";
import fs from "fs";
import { InsertProduct, Product } from "@shared/schema";
import { storage } from "../storage";

// Simple feature extraction function
// In a production app, you'd use a proper computer vision library
async function extractFeatures(imagePath: string): Promise<any> {
  try {
    // Resize the image to a standard size
    const metadata = await sharp(imagePath).metadata();
    
    // This is a very simplified feature vector based on average color values
    // In a real app, you'd use a proper ML model or API
    const { data, info } = await sharp(imagePath)
      .resize(64, 64, { fit: 'cover' })
      .raw()
      .toBuffer({ resolveWithObject: true });
    
    // Calculate average RGB values for different regions of the image
    const features = {
      width: metadata.width,
      height: metadata.height,
      format: metadata.format,
      aspectRatio: metadata.width && metadata.height ? metadata.width / metadata.height : 1,
      // Simple color histogram (very basic, not effective for real similarity)
      colorFeatures: calculateColorFeatures(data, info.width, info.height)
    };
    
    return features;
  } catch (error) {
    console.error("Error extracting features:", error);
    throw error;
  }
}

// Calculate basic color features from image data
function calculateColorFeatures(data: Buffer, width: number, height: number) {
  const regions = 4; // Divide the image into regions
  const regionFeatures = [];
  
  const regionWidth = Math.floor(width / 2);
  const regionHeight = Math.floor(height / 2);
  
  // Calculate average RGB for each region
  for (let y = 0; y < 2; y++) {
    for (let x = 0; x < 2; x++) {
      let r = 0, g = 0, b = 0, pixelCount = 0;
      
      // Calculate boundaries for this region
      const startX = x * regionWidth;
      const endX = startX + regionWidth;
      const startY = y * regionHeight;
      const endY = startY + regionHeight;
      
      // Calculate average colors in this region
      for (let py = startY; py < endY; py++) {
        for (let px = startX; px < endX; px++) {
          const idx = (py * width + px) * 3;
          r += data[idx];
          g += data[idx + 1];
          b += data[idx + 2];
          pixelCount++;
        }
      }
      
      // Calculate averages
      regionFeatures.push({
        avgR: Math.round(r / pixelCount),
        avgG: Math.round(g / pixelCount),
        avgB: Math.round(b / pixelCount)
      });
    }
  }
  
  return regionFeatures;
}

// Generate optimized versions of the uploaded image
async function optimizeImage(imagePath: string): Promise<string> {
  const uploadDir = path.join(process.cwd(), "uploads");
  const filename = path.basename(imagePath);
  const optimizedPath = path.join(uploadDir, `optimized_${filename}`);
  
  await sharp(imagePath)
    .resize(800) // Resize to max width of 800px
    .jpeg({ quality: 80, progressive: true }) // Progressive JPEG with 80% quality
    .toFile(optimizedPath);
    
  return optimizedPath;
}

// Search for similar products based on uploaded image
export async function searchSimilarProducts(imagePath: string): Promise<Product[]> {
  try {
    // Optimize the uploaded image
    const optimizedPath = await optimizeImage(imagePath);
    
    // Extract features from the image
    const features = await extractFeatures(optimizedPath);
    
    // Use the storage service to find similar products
    const similarProducts = await storage.searchProductsByImage(features);
    
    return similarProducts;
  } catch (error) {
    console.error("Error searching similar products:", error);
    throw error;
  }
}
