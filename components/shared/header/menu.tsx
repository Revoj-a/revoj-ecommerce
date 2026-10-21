import { Button } from "@/components/ui/button";
import ModeToggle from "./mode-toggle";
import Link from "next/link";
import { EllipsisVertical, ShoppingCart, UserIcon } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

const Menu = () => {
  return (
    <div className="flex justify-end gap-3">
      <nav className="hidden md:flex w-full max-w-xs gap-1">
        <ModeToggle />
        <Button asChild variant="ghost">
          <Link href="/cart">
            <ShoppingCart /> Cart
          </Link>
        </Button>
        <Button asChild>
          <Link href="/sign-in">
            <UserIcon /> Sign In
          </Link>
        </Button>
      </nav>
      <nav className="md:hidden">
        <Sheet>
          <SheetTrigger className="align-middle">
            <EllipsisVertical />
          </SheetTrigger>
          <SheetContent className="flex flex-col gap-4">
            <SheetHeader className="text-left">
              <SheetTitle>Menu</SheetTitle>
              <SheetDescription className="sr-only"></SheetDescription>
            </SheetHeader>
            <div className="flex flex-col items-start gap-3 px-6">
              <div className="flex items-center justify-between w-full py-1">
                <span className="text-sm font-medium">Theme</span>
                <ModeToggle />
              </div>
              <Button asChild variant="ghost" className="w-fit justify-start">
                <Link href="/cart">
                  <ShoppingCart className=" mr-2 size-4" /> Cart
                </Link>
              </Button>
              <Button asChild className="w-fit justify-start">
                <Link href="/sign-in">
                  <UserIcon className="mr-2 size-4" /> Sign In
                </Link>
              </Button>
            </div>
          </SheetContent>
        </Sheet>
      </nav>
    </div>
  );
};

export default Menu;
