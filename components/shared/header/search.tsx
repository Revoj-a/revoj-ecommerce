import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getAllCategories } from "@/lib/actions/product-actions";
import { SearchIcon } from "lucide-react";

const Search = async () => {
  const categories = await getAllCategories();

  return (
    <form action="/search" method="GET">
      <div className="flex w-full max-w-sm items-center space-x-2">
        <Select name="category" defaultValue="all">
          <SelectTrigger className="w-36 shrink-0 capitalize">
            <SelectValue placeholder="All" />
          </SelectTrigger>
          <SelectContent sideOffset={6}>
            <SelectItem value="all">All</SelectItem>
            {categories.map((item) => (
              <SelectItem key={item.category} value={item.category}>
                {item.category}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Input
          name="q"
          type="text"
          placeholder="Search..."
          className="min-w-0 flex-1 md:w-28 lg:w-64"
        />
        <Button type="submit" aria-label="Search" className="shrink-0">
          <SearchIcon />
        </Button>
      </div>
    </form>
  );
};

export default Search;
