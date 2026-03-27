import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { SkeletonRows } from "@/components/ui/skeleton-rows";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { IssueStatus } from "../backend";
import {
  useActiveIssues,
  useAllBooks,
  useAllMembers,
  usePayFine,
  useUnpaidFines,
} from "../hooks/useQueries";

export function FinesPage() {
  const { data: unpaidFines = [], isLoading } = useUnpaidFines();
  const { data: allIssues = [] } = useActiveIssues();
  const { data: members = [] } = useAllMembers();
  const { data: books = [] } = useAllBooks();
  const payFine = usePayFine();

  const memberMap = new Map(members.map((m) => [m.id.toString(), m]));
  const bookMap = new Map(books.map((b) => [b.id.toString(), b]));

  const [showPaid, setShowPaid] = useState(false);

  const paidFines = allIssues.filter(
    (i) => i.finePaid && i.status === IssueStatus.returned,
  );
  const displayFines = showPaid ? paidFines : unpaidFines;

  const handlePay = async (issueId: bigint) => {
    try {
      await payFine.mutateAsync(issueId);
      toast.success("Fine marked as paid!");
    } catch (err) {
      toast.error(`Failed: ${(err as Error).message}`);
    }
  };

  return (
    <div className="space-y-4" data-ocid="fines.page">
      <div className="flex items-center gap-3 justify-between">
        <div>
          <h2 className="font-serif font-semibold">
            {showPaid ? "Paid Fines" : "Unpaid Fines"}
          </h2>
          <p className="text-sm text-muted-foreground">
            {displayFines.length} record{displayFines.length !== 1 ? "s" : ""}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Label htmlFor="showPaid" className="text-sm">
            Show Paid
          </Label>
          <Switch
            id="showPaid"
            checked={showPaid}
            onCheckedChange={setShowPaid}
            data-ocid="fines.paid.toggle"
          />
        </div>
      </div>

      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="text-muted-foreground">Member</TableHead>
                <TableHead className="text-muted-foreground">Book</TableHead>
                <TableHead className="text-muted-foreground">
                  Fine Amount
                </TableHead>
                <TableHead className="text-muted-foreground hidden md:table-cell">
                  Due Date
                </TableHead>
                <TableHead className="text-muted-foreground hidden md:table-cell">
                  Days Late
                </TableHead>
                <TableHead className="text-muted-foreground">Status</TableHead>
                {!showPaid && (
                  <TableHead className="text-muted-foreground">
                    Action
                  </TableHead>
                )}
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <SkeletonRows count={3} colSpan={7} />
              ) : displayFines.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-12">
                    {showPaid ? (
                      <>
                        <AlertCircle className="h-10 w-10 mx-auto text-muted-foreground mb-2" />
                        <p
                          className="text-muted-foreground"
                          data-ocid="fines.empty_state"
                        >
                          No paid fines
                        </p>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="h-10 w-10 mx-auto text-green-500 mb-2" />
                        <p
                          className="text-muted-foreground"
                          data-ocid="fines.empty_state"
                        >
                          No unpaid fines — great!
                        </p>
                      </>
                    )}
                  </TableCell>
                </TableRow>
              ) : (
                displayFines.map((issue, idx) => {
                  const daysLate = Math.max(
                    0,
                    Math.floor((Date.now() - Number(issue.dueDate)) / 86400000),
                  );
                  return (
                    <TableRow
                      key={issue.id.toString()}
                      className="border-border"
                      data-ocid={`fines.item.${idx + 1}`}
                    >
                      <TableCell className="font-medium">
                        {memberMap.get(issue.memberId.toString())?.name ?? "—"}
                      </TableCell>
                      <TableCell>
                        {bookMap.get(issue.bookId.toString())?.title ?? "—"}
                      </TableCell>
                      <TableCell className="font-semibold text-destructive">
                        ₹{Number(issue.fineAmount) || daysLate * 5}
                      </TableCell>
                      <TableCell className="hidden md:table-cell text-muted-foreground">
                        {new Date(Number(issue.dueDate)).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        {daysLate}d
                      </TableCell>
                      <TableCell>
                        <Badge
                          className={
                            issue.finePaid
                              ? "bg-green-700/20 text-green-300 border-green-700/30"
                              : "bg-destructive/20 text-destructive border-destructive/30"
                          }
                        >
                          {issue.finePaid ? "Paid" : "Unpaid"}
                        </Badge>
                      </TableCell>
                      {!showPaid && (
                        <TableCell>
                          <Button
                            size="sm"
                            variant="outline"
                            className="border-primary text-primary hover:bg-primary/10"
                            onClick={() => handlePay(issue.id)}
                            disabled={payFine.isPending}
                            data-ocid={`fines.pay.button.${idx + 1}`}
                          >
                            Mark Paid
                          </Button>
                        </TableCell>
                      )}
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
