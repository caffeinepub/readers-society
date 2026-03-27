import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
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
import { ClipboardList, Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { IssueStatus } from "../backend";
import {
  useActiveIssues,
  useAllBooks,
  useAllMembers,
  useIssueBook,
} from "../hooks/useQueries";

function formatDate(ts: bigint) {
  return new Date(Number(ts)).toLocaleDateString();
}

const today = () => new Date().toISOString().split("T")[0];
const inDays = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().split("T")[0];
};

export function IssuesPage() {
  const { data: books = [] } = useAllBooks();
  const { data: members = [] } = useAllMembers();
  const { data: activeIssues = [], isLoading } = useActiveIssues();
  const issueBook = useIssueBook();

  const memberMap = new Map(members.map((m) => [m.id.toString(), m]));
  const bookMap = new Map(books.map((b) => [b.id.toString(), b]));

  const availableBooks = books.filter((b) => Number(b.availableCopies) > 0);

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    memberId: "",
    bookId: "",
    issueDate: today(),
    dueDate: inDays(14),
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.memberId || !form.bookId) {
      toast.error("Select member and book.");
      return;
    }
    try {
      const id = await issueBook.mutateAsync({
        memberId: BigInt(form.memberId),
        bookId: BigInt(form.bookId),
        issueDate: new Date(form.issueDate).getTime(),
        dueDate: new Date(form.dueDate).getTime(),
      });
      if (id === null) {
        toast.error("Book not available.");
        return;
      }
      toast.success("Book issued successfully!");
      setModalOpen(false);
      setForm({
        memberId: "",
        bookId: "",
        issueDate: today(),
        dueDate: inDays(14),
      });
    } catch (err) {
      toast.error(`Failed: ${(err as Error).message}`);
    }
  };

  return (
    <div className="space-y-4" data-ocid="issues.page">
      <div className="flex justify-end">
        <Button
          onClick={() => setModalOpen(true)}
          className="bg-primary text-primary-foreground gap-2"
          data-ocid="issues.add_button"
        >
          <Plus className="h-4 w-4" /> Issue Book
        </Button>
      </div>

      <Card className="bg-card border-border">
        <CardHeader className="pb-3">
          <CardTitle className="font-serif text-base">
            Active Issues ({activeIssues.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead className="text-muted-foreground">
                    Member
                  </TableHead>
                  <TableHead className="text-muted-foreground">Book</TableHead>
                  <TableHead className="text-muted-foreground hidden md:table-cell">
                    Issued
                  </TableHead>
                  <TableHead className="text-muted-foreground">Due</TableHead>
                  <TableHead className="text-muted-foreground">
                    Status
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <SkeletonRows count={3} colSpan={5} />
                ) : activeIssues.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-12">
                      <ClipboardList className="h-10 w-10 mx-auto text-muted-foreground mb-2" />
                      <p
                        className="text-muted-foreground"
                        data-ocid="issues.empty_state"
                      >
                        No active issues
                      </p>
                    </TableCell>
                  </TableRow>
                ) : (
                  activeIssues.map((issue, idx) => {
                    const isOverdue =
                      issue.status === IssueStatus.overdue ||
                      Number(issue.dueDate) < Date.now();
                    return (
                      <TableRow
                        key={issue.id.toString()}
                        className={`border-border ${isOverdue ? "bg-destructive/5" : ""}`}
                        data-ocid={`issues.item.${idx + 1}`}
                      >
                        <TableCell className="font-medium">
                          {memberMap.get(issue.memberId.toString())?.name ??
                            "—"}
                        </TableCell>
                        <TableCell>
                          {bookMap.get(issue.bookId.toString())?.title ?? "—"}
                        </TableCell>
                        <TableCell className="hidden md:table-cell text-muted-foreground">
                          {formatDate(issue.issueDate)}
                        </TableCell>
                        <TableCell
                          className={
                            isOverdue ? "text-destructive font-medium" : ""
                          }
                        >
                          {formatDate(issue.dueDate)}
                        </TableCell>
                        <TableCell>
                          <Badge
                            className={
                              isOverdue
                                ? "bg-destructive/20 text-destructive border-destructive/30"
                                : "bg-green-700/20 text-green-300 border-green-700/30"
                            }
                          >
                            {isOverdue ? "Overdue" : "Active"}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent
          className="bg-card border-border"
          data-ocid="issues.dialog"
        >
          <DialogHeader>
            <DialogTitle className="font-serif">Issue a Book</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>Member *</Label>
              <Select
                value={form.memberId}
                onValueChange={(v) => setForm((f) => ({ ...f, memberId: v }))}
              >
                <SelectTrigger
                  className="mt-1 bg-input border-border"
                  data-ocid="issues.member.select"
                >
                  <SelectValue placeholder="Select a member" />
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
            <div>
              <Label>Book *</Label>
              <Select
                value={form.bookId}
                onValueChange={(v) => setForm((f) => ({ ...f, bookId: v }))}
              >
                <SelectTrigger
                  className="mt-1 bg-input border-border"
                  data-ocid="issues.book.select"
                >
                  <SelectValue placeholder="Select an available book" />
                </SelectTrigger>
                <SelectContent className="bg-popover border-border">
                  {availableBooks.map((b) => (
                    <SelectItem key={b.id.toString()} value={b.id.toString()}>
                      {b.title} — {Number(b.availableCopies)} left
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="issueDate">Issue Date</Label>
                <Input
                  id="issueDate"
                  type="date"
                  value={form.issueDate}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, issueDate: e.target.value }))
                  }
                  className="mt-1 bg-input border-border"
                  data-ocid="issues.issueDate.input"
                />
              </div>
              <div>
                <Label htmlFor="dueDate">Due Date</Label>
                <Input
                  id="dueDate"
                  type="date"
                  value={form.dueDate}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, dueDate: e.target.value }))
                  }
                  className="mt-1 bg-input border-border"
                  data-ocid="issues.dueDate.input"
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="ghost"
                onClick={() => setModalOpen(false)}
                data-ocid="issues.cancel_button"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="bg-primary text-primary-foreground"
                disabled={issueBook.isPending}
                data-ocid="issues.submit_button"
              >
                {issueBook.isPending ? "Issuing…" : "Issue Book"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
