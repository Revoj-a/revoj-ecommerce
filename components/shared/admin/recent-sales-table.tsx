import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ROUTES } from "@/lib/routes";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { Prisma } from "@prisma/client";
import Link from "next/link";

interface RecentSalesTableProps {
  orders: Array<{
    id: string;
    createdAt: Date;
    totalPrice: Prisma.Decimal | number | string;
    user: { name: string | null } | null;
  }>;
}

const RecentSalesTable = ({ orders }: RecentSalesTableProps) => {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>BUYER</TableHead>
          <TableHead>DATE</TableHead>
          <TableHead>TOTAL</TableHead>
          <TableHead>ACTIONS</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {orders.map((order) => (
          <TableRow key={order.id}>
            <TableCell>
              {order?.user?.name ? order.user.name : "Deleted User"}
            </TableCell>
            <TableCell>{formatDateTime(order.createdAt).dateOnly}</TableCell>
            <TableCell>{formatCurrency(Number(order.totalPrice))}</TableCell>
            <TableCell>
              <Link href={ROUTES.order.details(order.id)}>
                <span className="px-2">Details</span>
              </Link>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};

export default RecentSalesTable;
