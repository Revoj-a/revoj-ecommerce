"use client";

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import Autoplay from "embla-carousel-autoplay";
import Link from "next/link";
import Image from "next/image";
import { ROUTES } from "@/lib/routes";
import { SerializedProduct } from "../types";

interface ProductCarouselProps {
  data: SerializedProduct[];
}

const ProductCarousel = ({ data }: ProductCarouselProps) => {
  return (
    <Carousel
      className="w-full mb-12"
      opts={{
        loop: true,
      }}
      plugins={[
        Autoplay({
          delay: 1000,
          stopOnInteraction: true,
          stopOnMouseEnter: true,
        }),
      ]}
    >
      <CarouselContent>
        {data.map((product) => {
          const bannerSrc = product.banner || product.images?.[0];

          return (
            <CarouselItem key={product.slug}>
              <Link href={ROUTES.product.details(product.slug)}>
                <div className="relative mx-auto">
                  {bannerSrc && (
                    <>
                      <Image
                        src={bannerSrc}
                        alt={product.name}
                        width={0}
                        height={0}
                        sizes="100vw"
                        className="w-full h-auto"
                      />
                      <div className="absolute inset-0 flex items-end justify-center">
                        <h2 className="bg-gray-900 bg-opacity-50 text-2xl font-bold px-2 text-white">
                          {product.name}
                        </h2>
                      </div>
                    </>
                  )}
                </div>
              </Link>
            </CarouselItem>
          );
        })}
      </CarouselContent>
      <CarouselPrevious />
      <CarouselNext />
    </Carousel>
  );
};

export default ProductCarousel;
