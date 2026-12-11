import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { getAllCategories } from "@/lib/actions/product-actions";
import { MenuIcon } from "lucide-react";
import Link from "next/link";

const CategoryDrawer = async () => {
  const categories = await getAllCategories();

  return (
    <Drawer swipeDirection="left">
      <DrawerTrigger render={<Button variant="outline" size="icon" />}>
        <MenuIcon />
      </DrawerTrigger>
      <DrawerContent className="h-full max-w-sm">
        <DrawerHeader>
          <DrawerTitle>Select a category</DrawerTitle>
          <div className="space-y-1 mt-4">
            {categories.map((x) => (
              <Button
                variant="ghost"
                className="w-full justify-start"
                nativeButton={false}
                key={x.category}
                render={
                  <DrawerClose
                    nativeButton={false}
                    render={
                      <Link href={`/search?category=${x.category}`}>
                        {x.category} ({x._count})
                      </Link>
                    }
                  />
                }
              />
            ))}
          </div>
        </DrawerHeader>
      </DrawerContent>
    </Drawer>
  );
};

export default CategoryDrawer;
