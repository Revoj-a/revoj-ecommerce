"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import React from "react";
import { ROUTES } from "@/lib/routes";

const links = [
  {
    title: "Overview",
    href: ROUTES.admin.overview,
  },
  {
    title: "Products",
    href: ROUTES.admin.products,
  },
  {
    title: "Orders",
    href: ROUTES.admin.orders,
  },
  {
    title: "Users",
    href: ROUTES.admin.users,
  },
];

interface MainNavProps extends React.HTMLAttributes<HTMLElement> {
  className?: string;
}

const MainNav = ({ className, ...props }: MainNavProps) => {
  const pathname = usePathname();
  return (
    <nav
      className={cn("flex items-center space-x-4 lg:space-x-6", className)}
      {...props}
    >
      {links.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={cn(
            "text-sm font-medium transition-colors hover:text-primary",
            pathname.includes(item.href) ? "" : "text-muted-foreground",
          )}
        >
          {item.title}
        </Link>
      ))}
    </nav>
  );
};

export default MainNav;
