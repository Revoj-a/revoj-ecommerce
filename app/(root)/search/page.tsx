import { ProductCard } from "@/components/shared/product";
import {
  getAllProducts,
  getAllCategories,
} from "@/lib/actions/product-actions";
import { PRICE_FILTERS } from "@/lib/constants";
import {
  buildSearchUrl,
  SearchQueryParams,
} from "@/lib/queries/product-filters";
import Link from "next/link";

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

  const categories = await getAllCategories();

  return (
    <div className="grid md:grid-cols-5 md:gap-5">
      <div className="filter-links">
        {/* Category Links */}
        <div className="text-xl mb-2 mt-3">Department</div>
        <div>
          <ul className="space-y-1">
            <li>
              <Link
                className={`${(category === "all" || category === "") && "font-bold"}`}
                href={getFilterUrl({ category: "all" })}
              >
                Any
              </Link>
            </li>
            {categories.map((x) => (
              <li key={x.category}>
                <Link
                  className={`${category === x.category && "font-bold"}`}
                  href={getFilterUrl({ category: x.category })}
                >
                  {x.category}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        {/* Price Links */}
        <div className="text-xl mb-2 mt-8">Price</div>
        <div>
          <ul className="space-y-1">
            {PRICE_FILTERS.map((item) => {
              const isSelected =
                item.value === "all"
                  ? price === "all" || price === ""
                  : price === item.value;

              return (
                <li key={item.value}>
                  <Link
                    className={isSelected ? "font-bold" : undefined}
                    href={getFilterUrl({ price: item.value })}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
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
