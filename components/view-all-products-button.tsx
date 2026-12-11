import { ROUTES } from "@/lib/routes";
import { Button } from "./ui/button";
import Link from "next/link";

const ViewAllProductsButton = () => {
  return (
    <div className="flex justify-center items-center my-8">
      <Button
        nativeButton={false}
        render={<Link href={ROUTES.search ?? "/search"} />}
        className="px-8 py-4 text-lg font-semibold"
      >
        View All Products
      </Button>
    </div>
  );
};

export default ViewAllProductsButton;
