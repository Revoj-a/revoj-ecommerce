import Link from "next/link";
import Image from "next/image";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import ProductPrice from "./product-price";
import { Product } from "../types";
import { ROUTES } from "@/lib/routes";

interface Props {
  product: Product;
}

const ProductCard = ({ product }: Props) => {
  return (
    <Card className="w-full max-w-sm mx-auto overflow-hidden">
      <CardHeader className="p-4">
        <Link
          href={ROUTES.product.details(product.slug)}
          className="w-full h-52 flex items-center justify-center bg-secondary/20 relative rounded-md"
        >
          <Image
            src={product.images[0]}
            alt={product.name}
            height={300}
            width={300}
            priority={true}
          />
        </Link>
      </CardHeader>
      <CardContent className="p-4 grid gap-4">
        <div className="text-xs text-muted-foreground">{product.brand}</div>
        <Link href={ROUTES.product.details(product.slug)}>
          <h2 className="text-sm font-medium line-clamp-2 hover:underline">
            {product.name}
          </h2>
        </Link>
        <div className="flex-between gap-4">
          <p className="text-xs text-muted-foreground">
            {Number(product.rating)} Stars
          </p>
          {product.stock > 0 ? (
            <ProductPrice value={Number(product.price)} />
          ) : (
            <p className="text-destructive text-xs">Out of Stock</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default ProductCard;
