"use client";
import { useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface Props {
  images: string[];
}

const ProductImages = ({ images }: Props) => {
  const [current, setCurrent] = useState(0);

  return (
    <div className="space-y-4 w-full flex flex-col items-center">
      <div className="w-full relative aspect-square max-h-125 overflow-hidden rounded-lg bg-secondary flex items-center justify-center">
        <Image
          src={images[current]}
          alt="product image"
          width={1000}
          height={1000}
          className="w-full h-full object-cover object-center"
          loading="eager"
        />
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        {images.map((image, index) => (
          <button
            type="button"
            key={`${image}-${index}`}
            onClick={() => setCurrent(index)}
            className={cn(
              "border mr-2 cursor-pointer hover:border-blue-800",
              current === index && "border-blue-700",
            )}
          >
            <Image
              src={image}
              alt={`product thumbnail ${index + 1}`}
              height={100}
              width={100}
            />
          </button>
        ))}
      </div>
    </div>
  );
};

export default ProductImages;
