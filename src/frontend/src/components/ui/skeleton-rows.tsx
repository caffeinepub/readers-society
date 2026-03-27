import { Skeleton } from "@/components/ui/skeleton";
import { TableCell, TableRow } from "@/components/ui/table";

interface SkeletonRowsProps {
  count?: number;
  colSpan?: number;
}

export function SkeletonRows({ count = 3, colSpan = 6 }: SkeletonRowsProps) {
  const rows = ["sk1", "sk2", "sk3", "sk4", "sk5"].slice(0, count);
  return (
    <>
      {rows.map((k) => (
        <TableRow key={k}>
          <TableCell colSpan={colSpan}>
            <Skeleton className="h-8 w-full" />
          </TableCell>
        </TableRow>
      ))}
    </>
  );
}
