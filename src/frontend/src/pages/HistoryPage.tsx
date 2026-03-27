import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SkeletonRows } from "@/components/ui/skeleton-rows";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { History } from "lucide-react";
import { useState } from "react";
import { IssueStatus } from "../backend";
import {
  useAllBooks,
  useAllMembers,
  useBorrowingHistory,
} from "../hooks/useQueries";

export function HistoryPage() {
  const { data: members = [] } = useAllMembers();
  const { data: books = [] } = useAllBooks();
  const [selectedMemberId, setSelectedMemberId] = useState<string>("");

  const memberId = selectedMemberId ? BigInt(selectedMemberId) : null;
  const { data: history = [], isLoading } = useBorrowingHistory(memberId);

  const bookMap = new Map(books.map((b) => [b.id.toString(), b]));

  const statusColor = (status: IssueStatus) => {
    if (status === IssueStatus.returned)
      return "bg-green-700/20 text-green-300 border-green-700/30";
    if (status === IssueStatus.overdue)
      return "bg-destructive/20 text-destructive border-destructive/30";
    return "bg-blue-700/20 text-blue-300 border-blue-700/30";
  };

  return (
    <div className="space-y-4" data-ocid="history.page">
      <div>
        <Label
          htmlFor="memberSelect"
          className="text-sm font-medium text-foreground mb-1 block"
        >
          Select Member
        </Label>
        <Select value={selectedMemberId} onValueChange={setSelectedMemberId}>
          <SelectTrigger
            id="memberSelect"
            className="w-full md:w-80 bg-input border-border"
            data-ocid="history.member.select"
          >
            <SelectValue placeholder="Choose a member to view history" />
          </SelectTrigger>
          <SelectContent className="bg-popover border-border">
            {members.map((m) => (
              <SelectItem key={m.id.toString()} value={m.id.toString()}>
                {m.name} ({m.membershipId})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {!selectedMemberId ? (
        <div
          className="bg-card border border-border rounded-lg py-16 text-center"
          data-ocid="history.empty_state"
        >
          <History className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
          <p className="text-muted-foreground">
            Select a member to view their borrowing history
          </p>
        </div>
      ) : (
        <div className="bg-card border border-border rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead className="text-muted-foreground">Book</TableHead>
                  <TableHead className="text-muted-foreground">
                    Issued
                  </TableHead>
                  <TableHead className="text-muted-foreground">Due</TableHead>
                  <TableHead className="text-muted-foreground hidden md:table-cell">
                    Returned
                  </TableHead>
                  <TableHead className="text-muted-foreground">
                    Status
                  </TableHead>
                  <TableHead className="text-muted-foreground">Fine</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <SkeletonRows count={3} colSpan={6} />
                ) : history.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-12">
                      <p
                        className="text-muted-foreground"
                        data-ocid="history.empty_state"
                      >
                        No borrowing history for this member
                      </p>
                    </TableCell>
                  </TableRow>
                ) : (
                  history.map((issue, idx) => (
                    <TableRow
                      key={issue.id.toString()}
                      className="border-border"
                      data-ocid={`history.item.${idx + 1}`}
                    >
                      <TableCell className="font-medium">
                        {bookMap.get(issue.bookId.toString())?.title ?? "—"}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {new Date(Number(issue.issueDate)).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {new Date(Number(issue.dueDate)).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="hidden md:table-cell text-muted-foreground">
                        {issue.returnDate
                          ? new Date(
                              Number(issue.returnDate),
                            ).toLocaleDateString()
                          : "—"}
                      </TableCell>
                      <TableCell>
                        <Badge className={statusColor(issue.status)}>
                          {issue.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {Number(issue.fineAmount) > 0 ? (
                          <span
                            className={
                              issue.finePaid
                                ? "text-green-400"
                                : "text-destructive"
                            }
                          >
                            ₹{Number(issue.fineAmount)}{" "}
                            {issue.finePaid ? "✓" : ""}
                          </span>
                        ) : (
                          "—"
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      )}
    </div>
  );
}
