import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertTriangle,
  BookOpen,
  ClipboardList,
  Clock,
  TrendingUp,
  Users,
} from "lucide-react";
import {
  useAllBooks,
  useAllMembers,
  useDashboardStats,
  useDueDateReminders,
  useMostBorrowedBooks,
  useOverdueIssues,
} from "../hooks/useQueries";

export function DashboardPage() {
  const { data: stats, isLoading: statsLoading } = useDashboardStats();
  const { data: reminders = [] } = useDueDateReminders();
  const { data: mostBorrowed = [] } = useMostBorrowedBooks();
  const { data: overdueIssues = [] } = useOverdueIssues();
  const { data: members = [] } = useAllMembers();
  const { data: books = [] } = useAllBooks();

  const memberMap = new Map(members.map((m) => [m.id.toString(), m]));
  const bookMap = new Map(books.map((b) => [b.id.toString(), b]));

  const statCards = [
    {
      label: "Total Books",
      value: stats?.totalBooks,
      icon: BookOpen,
      color: "text-primary",
    },
    {
      label: "Total Members",
      value: stats?.totalMembers,
      icon: Users,
      color: "text-chart-2",
    },
    {
      label: "Currently Issued",
      value: stats?.totalIssued,
      icon: ClipboardList,
      color: "text-chart-5",
    },
    {
      label: "Overdue",
      value: stats?.totalOverdue,
      icon: AlertTriangle,
      color: "text-destructive",
    },
  ];

  return (
    <div className="space-y-6" data-ocid="dashboard.page">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map(({ label, value, icon: Icon, color }) => (
          <Card key={label} className="bg-card border-border">
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">{label}</p>
                  {statsLoading ? (
                    <Skeleton className="h-8 w-16" />
                  ) : (
                    <p className={`text-3xl font-serif font-bold ${color}`}>
                      {value !== undefined ? Number(value) : "—"}
                    </p>
                  )}
                </div>
                <Icon className={`h-5 w-5 mt-1 ${color} opacity-70`} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Due Date Reminders */}
        <Card className="bg-card border-border">
          <CardHeader className="pb-3">
            <CardTitle className="font-serif text-base flex items-center gap-2">
              <Clock className="h-4 w-4 text-primary" /> Due Soon (≤2 days)
            </CardTitle>
          </CardHeader>
          <CardContent>
            {reminders.length === 0 ? (
              <p className="text-muted-foreground text-sm text-center py-4">
                No books due soon 🎉
              </p>
            ) : (
              <div className="space-y-2">
                {reminders.map((issue) => {
                  const member = memberMap.get(issue.memberId.toString());
                  const book = bookMap.get(issue.bookId.toString());
                  const daysLeft = Math.ceil(
                    (Number(issue.dueDate) - Date.now()) / 86400000,
                  );
                  return (
                    <div
                      key={issue.id.toString()}
                      className="flex items-center justify-between p-2 bg-muted rounded-md"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">
                          {book?.title ?? "Unknown"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {member?.name ?? "Unknown"}
                        </p>
                      </div>
                      <Badge
                        variant={daysLeft <= 0 ? "destructive" : "outline"}
                        className="ml-2 flex-shrink-0"
                      >
                        {daysLeft <= 0 ? "Overdue" : `${daysLeft}d left`}
                      </Badge>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Most Borrowed */}
        <Card className="bg-card border-border">
          <CardHeader className="pb-3">
            <CardTitle className="font-serif text-base flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-primary" /> Most Borrowed
              Books
            </CardTitle>
          </CardHeader>
          <CardContent>
            {mostBorrowed.length === 0 ? (
              <p className="text-muted-foreground text-sm text-center py-4">
                No borrowing data yet
              </p>
            ) : (
              <div className="space-y-2">
                {mostBorrowed.map(([book, count], i) => (
                  <div
                    key={book.id.toString()}
                    className="flex items-center gap-3"
                  >
                    <span className="text-2xl font-serif font-bold text-primary w-6 text-center">
                      {i + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">
                        {book.title}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {book.author}
                      </p>
                    </div>
                    <Badge variant="secondary">{Number(count)}×</Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Overdue Issues */}
      {overdueIssues.length > 0 && (
        <Card className="bg-card border-border border-destructive/30">
          <CardHeader className="pb-3">
            <CardTitle className="font-serif text-base flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-4 w-4" /> Overdue Issues (
              {overdueIssues.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {overdueIssues.slice(0, 5).map((issue) => {
                const member = memberMap.get(issue.memberId.toString());
                const book = bookMap.get(issue.bookId.toString());
                const daysLate = Math.floor(
                  (Date.now() - Number(issue.dueDate)) / 86400000,
                );
                const fine = daysLate * 5;
                return (
                  <div
                    key={issue.id.toString()}
                    className="flex items-center justify-between p-2 bg-destructive/10 rounded-md"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">
                        {book?.title ?? "Unknown"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {member?.name} • {daysLate}d late
                      </p>
                    </div>
                    <Badge variant="destructive">₹{fine}</Badge>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
