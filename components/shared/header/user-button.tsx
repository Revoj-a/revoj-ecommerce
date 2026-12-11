import Link from "next/link";
import { auth } from "@/auth";
import { signOutUser } from "@/lib/actions/user-actions";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { UserIcon } from "lucide-react";
import { ROUTES } from "@/lib/routes";

const UserButton = async () => {
  const session = await auth();

  if (!session) {
    return (
      <Button
        asChild
        className="w-fit justify-start bg-black hover:bg-blue-950 text-white"
      >
        <Link href={ROUTES.signIn}>
          <UserIcon className="mr-2 size-4" /> Sign In
        </Link>
      </Button>
    );
  }

  const nameInitial = session.user?.name?.charAt(0).toUpperCase() ?? "U";

  return (
    <div className="flex gap-2 items-center">
      <DropdownMenu>
        <DropdownMenuTrigger className="relative w-8 h-8 rounded-full ml-2 flex items-center justify-center bg-gray-200 hover:bg-gray-300 transition-colors cursor-pointer outline-none text-sm font-medium">
          {nameInitial}
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-56" align="end">
          <DropdownMenuGroup>
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-1">
                <div className="text-sm font-medium leading-none">
                  {session.user?.name}
                </div>
                <div className="text-sm text-mute-foreground leading-none">
                  {session.user?.email}
                </div>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuItem>
              <Link href={ROUTES.user.profile} className="w-full">
                User Profile
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Link href={ROUTES.user.orders} className="w-full">
                Order History
              </Link>
            </DropdownMenuItem>
            {session?.user?.role === "admin" && (
              <DropdownMenuItem>
                <Link href={ROUTES.admin.overview} className="w-full">
                  Admin
                </Link>
              </DropdownMenuItem>
            )}
            <DropdownMenuItem className="p-0 mb-1">
              <form action={signOutUser} className="w-full p-1">
                <button
                  type="submit"
                  className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-destructive transition-colors outline-none cursor pointer"
                >
                  Sign Out
                </button>
              </form>
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};

export default UserButton;
