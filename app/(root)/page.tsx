import { ProductList, ProductCarousel } from "@/components/shared/product";
import {
  getLatestProducts,
  getFeaturedProducts,
} from "@/lib/actions/product-actions";

const HomePage = async () => {
  const latestProducts = await getLatestProducts();
  const featuredProducts = await getFeaturedProducts();

  return (
    <>
      {featuredProducts.length > 0 && (
        <ProductCarousel data={featuredProducts} />
      )}
      <ProductList data={latestProducts} title="Newest Arrivals" limit={4} />
    </>
  );
};

export default HomePage;
