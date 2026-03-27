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
import { Edit2, History, Plus, Search, Trash2, Users } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { Member } from "../backend";
import {
  useCreateMember,
  useDeleteMember,
  useSearchMembers,
  useUpdateMember,
} from "../hooks/useQueries";

const EMPTY = {
  name: "",
  phone: "",
  email: "",
  membershipId: "",
  joinDate: new Date().toISOString().split("T")[0],
};

interface Props {
  onViewHistory?: (memberId: bigint) => void;
}

export function MembersPage({ onViewHistory }: Props) {
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editMember, setEditMember] = useState<Member | null>(null);
  const [deleteMember, setDeleteMember] = useState<Member | null>(null);
  const [form, setForm] = useState(EMPTY);

  const { data: members = [], isLoading } = useSearchMembers(search);
  const createMember = useCreateMember();
  const updateMember = useUpdateMember();
  const deleteMemberMutation = useDeleteMember();

  const openAdd = () => {
    setEditMember(null);
    setForm(EMPTY);
    setModalOpen(true);
  };
  const openEdit = (m: Member) => {
    setEditMember(m);
    setForm({
      name: m.name,
      phone: m.phone,
      email: m.email,
      membershipId: m.membershipId,
      joinDate: new Date(Number(m.joinDate)).toISOString().split("T")[0],
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editMember) {
        await updateMember.mutateAsync({
          id: editMember.id,
          name: form.name,
          phone: form.phone,
          email: form.email,
          membershipId: form.membershipId,
        });
        toast.success("Member updated!");
      } else {
        const joinDate = new Date(form.joinDate).getTime();
        await createMember.mutateAsync({ ...form, joinDate });
        toast.success("Member added!");
      }
      setModalOpen(false);
    } catch (err) {
      toast.error(`Failed: ${(err as Error).message}`);
    }
  };

  const handleDelete = async () => {
    if (!deleteMember) return;
    try {
      await deleteMemberMutation.mutateAsync(deleteMember.id);
      toast.success("Member deleted.");
    } catch {
      toast.error("Failed to delete.");
    }
    setDeleteMember(null);
  };

  return (
    <div className="space-y-4" data-ocid="members.page">
      <div className="flex gap-3 items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search members by name, ID…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 bg-input border-border"
            data-ocid="members.search_input"
          />
        </div>
        <Button
          onClick={openAdd}
          className="bg-primary text-primary-foreground gap-2"
          data-ocid="members.add_button"
        >
          <Plus className="h-4 w-4" /> Add Member
        </Button>
      </div>

      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="text-muted-foreground">
                  Membership ID
                </TableHead>
                <TableHead className="text-muted-foreground">Name</TableHead>
                <TableHead className="text-muted-foreground hidden md:table-cell">
                  Phone
                </TableHead>
                <TableHead className="text-muted-foreground hidden lg:table-cell">
                  Email
                </TableHead>
                <TableHead className="text-muted-foreground hidden md:table-cell">
                  Join Date
                </TableHead>
                <TableHead className="text-muted-foreground">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <SkeletonRows count={3} colSpan={6} />
              ) : members.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-12">
                    <Users className="h-10 w-10 mx-auto text-muted-foreground mb-2" />
                    <p
                      className="text-muted-foreground"
                      data-ocid="members.empty_state"
                    >
                      No members found
                    </p>
                  </TableCell>
                </TableRow>
              ) : (
                members.map((m, idx) => (
                  <TableRow
                    key={m.id.toString()}
                    className="border-border"
                    data-ocid={`members.item.${idx + 1}`}
                  >
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      {m.membershipId}
                    </TableCell>
                    <TableCell className="font-medium">{m.name}</TableCell>
                    <TableCell className="hidden md:table-cell text-muted-foreground">
                      {m.phone}
                    </TableCell>
                    <TableCell className="hidden lg:table-cell text-muted-foreground">
                      {m.email}
                    </TableCell>
                    <TableCell className="hidden md:table-cell text-muted-foreground">
                      {new Date(Number(m.joinDate)).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => openEdit(m)}
                          data-ocid={`members.edit_button.${idx + 1}`}
                        >
                          <Edit2 className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => onViewHistory?.(m.id)}
                          data-ocid={`members.history.${idx + 1}`}
                        >
                          <History className="h-4 w-4 text-muted-foreground" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setDeleteMember(m)}
                          data-ocid={`members.delete_button.${idx + 1}`}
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

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent
          className="bg-card border-border"
          data-ocid="members.dialog"
        >
          <DialogHeader>
            <DialogTitle className="font-serif">
              {editMember ? "Edit Member" : "Add New Member"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            {(
              [
                { id: "name", label: "Name", placeholder: "Alice Johnson" },
                { id: "phone", label: "Phone", placeholder: "+1 555-0100" },
                {
                  id: "email",
                  label: "Email",
                  placeholder: "alice@example.com",
                },
                {
                  id: "membershipId",
                  label: "Membership ID",
                  placeholder: "MEM-001",
                },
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
                  data-ocid={`members.${id}.input`}
                />
              </div>
            ))}
            {!editMember && (
              <div>
                <Label htmlFor="joinDate">Join Date *</Label>
                <Input
                  id="joinDate"
                  type="date"
                  value={form.joinDate}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, joinDate: e.target.value }))
                  }
                  required
                  className="mt-1 bg-input border-border"
                  data-ocid="members.joinDate.input"
                />
              </div>
            )}
            <DialogFooter>
              <Button
                type="button"
                variant="ghost"
                onClick={() => setModalOpen(false)}
                data-ocid="members.cancel_button"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="bg-primary text-primary-foreground"
                disabled={createMember.isPending || updateMember.isPending}
                data-ocid="members.save_button"
              >
                {createMember.isPending || updateMember.isPending
                  ? "Saving…"
                  : editMember
                    ? "Save Changes"
                    : "Add Member"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={!!deleteMember}
        onOpenChange={(o) => !o && setDeleteMember(null)}
      >
        <AlertDialogContent
          className="bg-card border-border"
          data-ocid="members.modal"
        >
          <AlertDialogHeader>
            <AlertDialogTitle className="font-serif">
              Delete Member?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Remove &quot;{deleteMember?.name}&quot;? This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-ocid="members.cancel_button">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground"
              data-ocid="members.confirm_button"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
