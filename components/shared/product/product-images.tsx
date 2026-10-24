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
    <div className="space-y-4">
      <Image
        src={images[current]}
        alt="product image"
        width={1000}
        height={1000}
        className="min-h-125 object-cover object-center"
      />

      <div className="flex">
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
