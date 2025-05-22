import { useState, useEffect } from "react";
import { Skeleton } from "@/components/ui/skeleton";

interface ProgressiveImageProps {
  src: string;
  alt: string;
  className?: string;
  lowResSrc?: string;
  placeholderColor?: string;
}

export default function ProgressiveImage({
  src,
  alt,
  className = "",
  lowResSrc,
  placeholderColor = "#f5f5f7",
}: ProgressiveImageProps) {
  const [imgSrc, setImgSrc] = useState(lowResSrc || "");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    // Reset state when src changes
    setLoading(true);
    setError(false);
    setImgSrc(lowResSrc || "");

    const img = new Image();
    img.src = src;

    const onLoad = () => {
      setImgSrc(src);
      setLoading(false);
    };

    const onError = () => {
      setError(true);
      setLoading(false);
    };

    img.addEventListener("load", onLoad);
    img.addEventListener("error", onError);

    return () => {
      img.removeEventListener("load", onLoad);
      img.removeEventListener("error", onError);
    };
  }, [src, lowResSrc]);

  if (error) {
    return (
      <div
        className={`${className} bg-neutral-100 flex items-center justify-center`}
        style={{ backgroundColor: placeholderColor }}
        role="img"
        aria-label={alt}
      >
        <span className="material-icons text-neutral-400">broken_image</span>
      </div>
    );
  }

  return (
    <>
      {loading && <Skeleton className={className} />}
      <img
        src={imgSrc}
        alt={alt}
        className={`${className} transition-opacity duration-500 ease-in-out ${
          loading ? "opacity-0" : "opacity-100"
        }`}
        style={{ 
          filter: loading ? "blur(10px)" : "none",
          transition: "filter 0.3s ease-out" 
        }}
        loading="lazy"
      />
    </>
  );
}
