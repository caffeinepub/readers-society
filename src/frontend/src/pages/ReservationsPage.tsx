import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { BookMarked, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { ReservationStatus } from "../backend";
import {
  useAllBooks,
  useAllMembers,
  useCancelReservation,
  useReservationsByBook,
  useReserveBook,
} from "../hooks/useQueries";

function BookReservationList({
  bookId,
  memberMap,
}: { bookId: bigint; memberMap: Map<string, { name: string }> }) {
  const { data: reservations = [] } = useReservationsByBook(bookId);
  const cancel = useCancelReservation();

  const active = reservations.filter(
    (r) => r.status === ReservationStatus.waiting,
  );
  if (active.length === 0) return null;

  return (
    <div className="space-y-2">
      {active.map((r, i) => (
        <div
          key={r.id.toString()}
          className="flex items-center justify-between p-2 bg-muted rounded-md"
          data-ocid={`reservations.item.${i + 1}`}
        >
          <div>
            <p className="text-sm font-medium">
              #{i + 1} —{" "}
              {memberMap.get(r.memberId.toString())?.name ?? "Unknown"}
            </p>
            <p className="text-xs text-muted-foreground">
              Reserved: {new Date(Number(r.reservedAt)).toLocaleDateString()}
            </p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={async () => {
              try {
                await cancel.mutateAsync(r.id);
                toast.success("Reservation cancelled.");
              } catch {
                toast.error("Failed to cancel.");
              }
            }}
            data-ocid={`reservations.delete_button.${i + 1}`}
          >
            <X className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      ))}
    </div>
  );
}

export function ReservationsPage() {
  const { data: books = [] } = useAllBooks();
  const { data: members = [] } = useAllMembers();
  const reserveBook = useReserveBook();

  const memberMap = new Map(members.map((m) => [m.id.toString(), m]));
  const unavailableBooks = books.filter((b) => Number(b.availableCopies) === 0);

  const [form, setForm] = useState({ memberId: "", bookId: "" });

  const handleReserve = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.memberId || !form.bookId) {
      toast.error("Select member and book.");
      return;
    }
    try {
      await reserveBook.mutateAsync({
        memberId: BigInt(form.memberId),
        bookId: BigInt(form.bookId),
      });
      toast.success("Reservation added to waiting list!");
      setForm({ memberId: "", bookId: "" });
    } catch (err) {
      toast.error(`Failed: ${(err as Error).message}`);
    }
  };

  return (
    <div className="space-y-6" data-ocid="reservations.page">
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="font-serif">New Reservation</CardTitle>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={handleReserve}
            className="flex flex-col sm:flex-row gap-3"
          >
            <Select
              value={form.memberId}
              onValueChange={(v) => setForm((f) => ({ ...f, memberId: v }))}
            >
              <SelectTrigger
                className="flex-1 bg-input border-border"
                data-ocid="reservations.member.select"
              >
                <SelectValue placeholder="Select member" />
              </SelectTrigger>
              <SelectContent className="bg-popover border-border">
                {members.map((m) => (
                  <SelectItem key={m.id.toString()} value={m.id.toString()}>
                    {m.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={form.bookId}
              onValueChange={(v) => setForm((f) => ({ ...f, bookId: v }))}
            >
              <SelectTrigger
                className="flex-1 bg-input border-border"
                data-ocid="reservations.book.select"
              >
                <SelectValue placeholder="Select unavailable book" />
              </SelectTrigger>
              <SelectContent className="bg-popover border-border">
                {unavailableBooks.length === 0 ? (
                  <SelectItem value="none" disabled>
                    All books available
                  </SelectItem>
                ) : (
                  unavailableBooks.map((b) => (
                    <SelectItem key={b.id.toString()} value={b.id.toString()}>
                      {b.title}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
            <Button
              type="submit"
              className="bg-primary text-primary-foreground"
              disabled={reserveBook.isPending}
              data-ocid="reservations.submit_button"
            >
              {reserveBook.isPending ? "Reserving…" : "Reserve"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <h2 className="font-serif text-lg font-semibold">
          Waiting List by Book
        </h2>
        {unavailableBooks.length === 0 ? (
          <Card className="bg-card border-border">
            <CardContent
              className="py-12 text-center"
              data-ocid="reservations.empty_state"
            >
              <BookMarked className="h-10 w-10 mx-auto text-muted-foreground mb-2" />
              <p className="text-muted-foreground">
                No books currently reserved
              </p>
            </CardContent>
          </Card>
        ) : (
          unavailableBooks.map((book) => (
            <Card key={book.id.toString()} className="bg-card border-border">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="font-serif text-sm">
                    {book.title}
                  </CardTitle>
                  <Badge variant="outline" className="text-xs">
                    {book.author}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <BookReservationList bookId={book.id} memberMap={memberMap} />
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
