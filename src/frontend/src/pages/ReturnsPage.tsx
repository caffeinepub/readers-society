import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CheckCircle2, RotateCcw } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { Issue } from "../backend";
import {
  useActiveIssues,
  useAllBooks,
  useAllMembers,
  useReturnBook,
} from "../hooks/useQueries";

export function ReturnsPage() {
  const { data: activeIssues = [] } = useActiveIssues();
  const { data: members = [] } = useAllMembers();
  const { data: books = [] } = useAllBooks();
  const returnBook = useReturnBook();

  const memberMap = new Map(members.map((m) => [m.id.toString(), m]));
  const bookMap = new Map(books.map((b) => [b.id.toString(), b]));

  const [selectedIssueId, setSelectedIssueId] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);

  const selectedIssue: Issue | undefined = activeIssues.find(
    (i) => i.id.toString() === selectedIssueId,
  );

  const daysLate = selectedIssue
    ? Math.max(
        0,
        Math.floor((Date.now() - Number(selectedIssue.dueDate)) / 86400000),
      )
    : 0;
  const fineAmount = daysLate * 5;

  const handleReturn = async () => {
    if (!selectedIssue) return;
    try {
      await returnBook.mutateAsync(selectedIssue.id);
      toast.success(
        fineAmount > 0
          ? `Book returned. Fine: ₹${fineAmount}`
          : "Book returned successfully!",
      );
      setSelectedIssueId("");
      setConfirmOpen(false);
    } catch (err) {
      toast.error(`Failed: ${(err as Error).message}`);
    }
  };

  return (
    <div className="space-y-6" data-ocid="returns.page">
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="font-serif">Process Return</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label
              htmlFor="returnSelect"
              className="text-sm font-medium text-foreground mb-1 block"
            >
              Select Issue to Return
            </Label>
            <Select value={selectedIssueId} onValueChange={setSelectedIssueId}>
              <SelectTrigger
                id="returnSelect"
                className="bg-input border-border"
                data-ocid="returns.issue.select"
              >
                <SelectValue placeholder="Choose an active issue…" />
              </SelectTrigger>
              <SelectContent className="bg-popover border-border">
                {activeIssues.length === 0 ? (
                  <SelectItem value="none" disabled>
                    No active issues
                  </SelectItem>
                ) : (
                  activeIssues.map((issue) => {
                    const member = memberMap.get(issue.memberId.toString());
                    const book = bookMap.get(issue.bookId.toString());
                    return (
                      <SelectItem
                        key={issue.id.toString()}
                        value={issue.id.toString()}
                      >
                        {member?.name} — {book?.title}
                      </SelectItem>
                    );
                  })
                )}
              </SelectContent>
            </Select>
          </div>

          {selectedIssue && (
            <div className="bg-muted rounded-lg p-4 space-y-3">
              <h3 className="font-serif font-semibold">Issue Details</h3>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-muted-foreground">Member</p>
                  <p className="font-medium">
                    {memberMap.get(selectedIssue.memberId.toString())?.name}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Book</p>
                  <p className="font-medium">
                    {bookMap.get(selectedIssue.bookId.toString())?.title}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Issued On</p>
                  <p>
                    {new Date(
                      Number(selectedIssue.issueDate),
                    ).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Due Date</p>
                  <p
                    className={
                      daysLate > 0 ? "text-destructive font-medium" : ""
                    }
                  >
                    {new Date(
                      Number(selectedIssue.dueDate),
                    ).toLocaleDateString()}
                  </p>
                </div>
              </div>
              {daysLate > 0 ? (
                <div className="bg-destructive/10 border border-destructive/30 rounded-md p-3">
                  <p className="text-sm font-medium text-destructive">
                    ⚠ Overdue by {daysLate} days
                  </p>
                  <p className="text-2xl font-serif font-bold text-destructive mt-1">
                    Fine: ₹{fineAmount}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    ₹5 × {daysLate} days
                  </p>
                </div>
              ) : (
                <Badge className="bg-green-700/20 text-green-300 border-green-700/30">
                  On Time — No Fine
                </Badge>
              )}
              <Button
                onClick={() => setConfirmOpen(true)}
                className="w-full bg-primary text-primary-foreground gap-2"
                data-ocid="returns.confirm_button"
              >
                <RotateCcw className="h-4 w-4" /> Confirm Return
              </Button>
            </div>
          )}

          {!selectedIssue && activeIssues.length === 0 && (
            <div className="text-center py-8" data-ocid="returns.empty_state">
              <CheckCircle2 className="h-12 w-12 mx-auto text-green-500 mb-2" />
              <p className="text-muted-foreground">
                No active issues to return
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent
          className="bg-card border-border"
          data-ocid="returns.modal"
        >
          <AlertDialogHeader>
            <AlertDialogTitle className="font-serif">
              Confirm Return
            </AlertDialogTitle>
            <AlertDialogDescription>
              Return &quot;
              {bookMap.get(selectedIssue?.bookId.toString() ?? "")?.title}&quot;
              {fineAmount > 0 ? ` with a fine of ₹${fineAmount}` : " (no fine)"}
              ?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-ocid="returns.cancel_button">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleReturn}
              className="bg-primary text-primary-foreground"
              disabled={returnBook.isPending}
              data-ocid="returns.confirm_button"
            >
              {returnBook.isPending ? "Processing…" : "Confirm Return"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
