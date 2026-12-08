import { ProductCard } from "@/components/shared/product";
import { getAllProducts } from "@/lib/actions/product-actions";
import {
  buildSearchUrl,
  SearchQueryParams,
} from "@/lib/queries/product-filters";

const SearchPage = async (props: {
  searchParams: Promise<{
    q?: string;
    category?: string;
    price?: string;
    rating?: string;
    sort?: string;
    page?: string;
  }>;
}) => {
  const {
    q = "all",
    category = "all",
    price = "all",
    rating = "all",
    sort = "newest",
    page = "1",
  } = await props.searchParams;

  const currentParams = { q, category, price, rating, sort, page };
  const getFilterUrl = (
    overrides: Partial<Record<keyof SearchQueryParams, string | number>>,
  ) => buildSearchUrl(currentParams, overrides);

  const products = await getAllProducts({
    query: q,
    category,
    price,
    rating,
    sort,
    page: Number(page),
  });

  return (
    <div className="grid md:grid-cols-5 md:gap-5">
      <div className="filter-links">{/** FILTER */}</div>
      <div className="md:col-span-4 space-y-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {products.data.length === 0 && <div>No products found</div>}
          {products.data.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default SearchPage;
