// Utility functions for client-side image processing
import imageCompression from "browser-image-compression";

// Compress image for faster upload
export async function compressImage(file: File): Promise<File> {
  try {
    const options = {
      maxSizeMB: 1, // Max size in MB
      maxWidthOrHeight: 1200, // Max dimensions
      useWebWorker: true // Use web workers for better performance
    };
    
    return await imageCompression(file, options);
  } catch (error) {
    console.error("Error compressing image:", error);
    return file; // Return original file if compression fails
  }
}

// Create a low resolution placeholder for progressive loading
export async function createPlaceholder(file: File): Promise<string> {
  try {
    const options = {
      maxSizeMB: 0.01, // Very small file
      maxWidthOrHeight: 50, // Tiny dimensions
      useWebWorker: true
    };
    
    const compressedFile = await imageCompression(file, options);
    return URL.createObjectURL(compressedFile);
  } catch (error) {
    console.error("Error creating placeholder:", error);
    return "";
  }
}

// Remove EXIF data from image for privacy
export async function removeExifData(file: File): Promise<File> {
  try {
    // Create a canvas to strip EXIF data
    const img = document.createElement("img");
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    
    if (!ctx) {
      throw new Error("Could not create canvas context");
    }
    
    // Convert the file to a data URL
    const dataUrl = await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.readAsDataURL(file);
    });
    
    // Create an image from the data URL
    await new Promise<void>((resolve) => {
      img.onload = () => resolve();
      img.src = dataUrl;
    });
    
    // Draw the image on a canvas to strip EXIF data
    canvas.width = img.width;
    canvas.height = img.height;
    ctx.drawImage(img, 0, 0);
    
    // Convert the canvas to a blob
    const blob = await new Promise<Blob>((resolve) => {
      canvas.toBlob((b) => resolve(b!), file.type);
    });
    
    // Create a new file from the blob
    return new File([blob], file.name, { type: file.type });
  } catch (error) {
    console.error("Error removing EXIF data:", error);
    return file; // Return original file if EXIF removal fails
  }
}
