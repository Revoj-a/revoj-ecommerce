"use client";

import { ROUTES } from "@/lib/routes";
import { usePathname, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Input } from "../ui/input";

const AdminSearch = () => {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const urlQuery = searchParams.get("query") ?? "";

  const formActionUrl = pathname.includes(ROUTES.admin.orders)
    ? ROUTES.admin.orders
    : pathname.includes(ROUTES.admin.users)
      ? ROUTES.admin.users
      : ROUTES.admin.products;

  const [queryValue, setQueryValue] = useState(urlQuery);
  const [prevUrlQuery, setPrevUrlQuery] = useState(urlQuery);

  if (urlQuery !== prevUrlQuery) {
    setPrevUrlQuery(urlQuery);
    setQueryValue(urlQuery);
  }

  return (
    <form action={formActionUrl} method="GET">
      <Input
        type="search"
        placeholder="Search..."
        name="query"
        value={queryValue}
        onChange={(e) => setQueryValue(e.target.value)}
        className="md:w-25 lg:w-75"
      />
      <button className="sr-only" type="submit">
        Search
      </button>
    </form>
  );
};

export default AdminSearch;
