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
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SkeletonRows } from "@/components/ui/skeleton-rows";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { BookOpen, Edit2, Plus, Search, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { Book } from "../backend";
import {
  useCreateBook,
  useDeleteBook,
  useSearchBooks,
  useUpdateBook,
} from "../hooks/useQueries";

const EMPTY_FORM = {
  title: "",
  author: "",
  genre: "",
  bookId: "",
  totalCopies: 1,
};

export function BooksPage() {
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editBook, setEditBook] = useState<Book | null>(null);
  const [deleteBook, setDeleteBook] = useState<Book | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const { data: books = [], isLoading } = useSearchBooks(search);
  const createBook = useCreateBook();
  const updateBook = useUpdateBook();
  const deleteBookMutation = useDeleteBook();

  const openAdd = () => {
    setEditBook(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };
  const openEdit = (b: Book) => {
    setEditBook(b);
    setForm({
      title: b.title,
      author: b.author,
      genre: b.genre,
      bookId: b.bookId,
      totalCopies: Number(b.totalCopies),
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editBook) {
        await updateBook.mutateAsync({ id: editBook.id, ...form });
        toast.success("Book updated!");
      } else {
        await createBook.mutateAsync(form);
        toast.success("Book added!");
      }
      setModalOpen(false);
    } catch (err) {
      toast.error(`Failed: ${(err as Error).message}`);
    }
  };

  const handleDelete = async () => {
    if (!deleteBook) return;
    try {
      await deleteBookMutation.mutateAsync(deleteBook.id);
      toast.success("Book deleted.");
    } catch {
      toast.error("Failed to delete.");
    }
    setDeleteBook(null);
  };

  return (
    <div className="space-y-4" data-ocid="books.page">
      <div className="flex gap-3 items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search books by title, author, genre…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 bg-input border-border"
            data-ocid="books.search_input"
          />
        </div>
        <Button
          onClick={openAdd}
          className="bg-primary text-primary-foreground gap-2"
          data-ocid="books.add_button"
        >
          <Plus className="h-4 w-4" /> Add Book
        </Button>
      </div>

      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="text-muted-foreground">Book ID</TableHead>
                <TableHead className="text-muted-foreground">Title</TableHead>
                <TableHead className="text-muted-foreground hidden md:table-cell">
                  Author
                </TableHead>
                <TableHead className="text-muted-foreground hidden lg:table-cell">
                  Genre
                </TableHead>
                <TableHead className="text-muted-foreground">Copies</TableHead>
                <TableHead className="text-muted-foreground">
                  Available
                </TableHead>
                <TableHead className="text-muted-foreground">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <SkeletonRows count={4} colSpan={7} />
              ) : books.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-12">
                    <BookOpen className="h-10 w-10 mx-auto text-muted-foreground mb-2" />
                    <p
                      className="text-muted-foreground"
                      data-ocid="books.empty_state"
                    >
                      No books found
                    </p>
                  </TableCell>
                </TableRow>
              ) : (
                books.map((book, idx) => (
                  <TableRow
                    key={book.id.toString()}
                    className="border-border"
                    data-ocid={`books.item.${idx + 1}`}
                  >
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      {book.bookId}
                    </TableCell>
                    <TableCell className="font-medium">{book.title}</TableCell>
                    <TableCell className="hidden md:table-cell text-muted-foreground">
                      {book.author}
                    </TableCell>
                    <TableCell className="hidden lg:table-cell">
                      <Badge variant="outline" className="text-xs">
                        {book.genre}
                      </Badge>
                    </TableCell>
                    <TableCell>{Number(book.totalCopies)}</TableCell>
                    <TableCell>
                      <Badge
                        className={
                          Number(book.availableCopies) > 0
                            ? "bg-green-700/30 text-green-300 border-green-700"
                            : "bg-destructive/20 text-destructive border-destructive/30"
                        }
                      >
                        {Number(book.availableCopies)} /{" "}
                        {Number(book.totalCopies)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => openEdit(book)}
                          data-ocid={`books.edit_button.${idx + 1}`}
                        >
                          <Edit2 className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setDeleteBook(book)}
                          data-ocid={`books.delete_button.${idx + 1}`}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent
          className="bg-card border-border"
          data-ocid="books.dialog"
        >
          <DialogHeader>
            <DialogTitle className="font-serif">
              {editBook ? "Edit Book" : "Add New Book"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            {(
              [
                {
                  id: "title",
                  label: "Title",
                  placeholder: "The Great Gatsby",
                },
                {
                  id: "author",
                  label: "Author",
                  placeholder: "F. Scott Fitzgerald",
                },
                { id: "genre", label: "Genre", placeholder: "Fiction" },
                { id: "bookId", label: "Book ID", placeholder: "ISBN-001" },
              ] as const
            ).map(({ id, label, placeholder }) => (
              <div key={id}>
                <Label htmlFor={id}>{label} *</Label>
                <Input
                  id={id}
                  value={form[id]}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, [id]: e.target.value }))
                  }
                  placeholder={placeholder}
                  required
                  className="mt-1 bg-input border-border"
                  data-ocid={`books.${id}.input`}
                />
              </div>
            ))}
            <div>
              <Label htmlFor="totalCopies">Total Copies *</Label>
              <Input
                id="totalCopies"
                type="number"
                min={1}
                value={form.totalCopies}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    totalCopies: Number.parseInt(e.target.value) || 1,
                  }))
                }
                required
                className="mt-1 bg-input border-border"
                data-ocid="books.totalCopies.input"
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="ghost"
                onClick={() => setModalOpen(false)}
                data-ocid="books.cancel_button"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="bg-primary text-primary-foreground"
                disabled={createBook.isPending || updateBook.isPending}
                data-ocid="books.save_button"
              >
                {createBook.isPending || updateBook.isPending
                  ? "Saving…"
                  : editBook
                    ? "Save Changes"
                    : "Add Book"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog
        open={!!deleteBook}
        onOpenChange={(o) => !o && setDeleteBook(null)}
      >
        <AlertDialogContent
          className="bg-card border-border"
          data-ocid="books.modal"
        >
          <AlertDialogHeader>
            <AlertDialogTitle className="font-serif">
              Delete Book?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete &quot;{deleteBook?.title}&quot;?
              This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-ocid="books.cancel_button">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground"
              data-ocid="books.confirm_button"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
