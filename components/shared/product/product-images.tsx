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
    <div className="space-y-4 max-w-full overflow-hidden">
      <div className="w-full relative">
        <Image
          src={images[current]}
          alt="product image"
          width={1000}
          height={1000}
          className="w-full h-auto max-h-125 min-h-52 md:min-h-20 object-cover object-center"
        />
      </div>
      <div className="flex">
        {images.map((image, index) => (
          <div
            key={image}
            onClick={() => setCurrent(index)}
            className={cn(
              "border mr-2 cursor-pointer hover:border-blue-800",
              current === index && "border-blue-700",
            )}
          >
            <Image src={image} alt="image" height={100} width={100} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProductImages;
