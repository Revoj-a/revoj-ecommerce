import Pagination from "@/components/shared/pagination";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getAllUsers, deleteUser } from "@/lib/actions/user.actions";
import { formatId } from "@/lib/utils";
import Link from "next/link";
import DeleteDialog from "@/components/shared/delete-dialog";
import { ROUTES } from "@/lib/routes";

export const metadata = {
  title: "Admin Users",
};

const AdminUserPage = async (props: {
  searchParams: Promise<{
    page: string;
  }>;
}) => {
  const { page = "1" } = await props.searchParams;

  const users = await getAllUsers({ page: Number(page) });

  return (
    <div className="space-y-2">
      <h2 className="h2-bold">Users</h2>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>NAME</TableHead>
              <TableHead>EMAIL</TableHead>
              <TableHead>ROLE</TableHead>
              <TableHead>ACTIONS</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.data.map((user) => (
              <TableRow key={user.id}>
                <TableCell>{formatId(user.id)}</TableCell>
                <TableCell>{user.name}</TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell>
                  {user.role === "user" ? (
                    <Badge className="bg-green-600/15 text-green-700 border-green-600/30">
                      User
                    </Badge>
                  ) : (
                    <Badge className="bg-amber-600/15 text-amber-700 border-amber-600/30">
                      Admin
                    </Badge>
                  )}
                </TableCell>
                <TableCell>
                  <Button
                    asChild
                    size="sm"
                    className="bg-black hover:bg-blue-950 text-white"
                  >
                    <Link href={ROUTES.admin.userUpdate(user.id)}>Edit</Link>
                  </Button>
                  <DeleteDialog id={user.id} action={deleteUser} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {users.totalPages > 1 && (
          <Pagination
            page={Number(page) || 1}
            totalPages={users?.totalPages}
          ></Pagination>
        )}
      </div>
    </div>
  );
};

export default AdminUserPage;
