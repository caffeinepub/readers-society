import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Book, Issue, Member } from "../backend";
import { useActor } from "./useActor";

export function useAllBooks() {
  const { actor, isFetching } = useActor();
  return useQuery<Book[]>({
    queryKey: ["books"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllBooks();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSearchBooks(term: string) {
  const { actor, isFetching } = useActor();
  return useQuery<Book[]>({
    queryKey: ["books", "search", term],
    queryFn: async () => {
      if (!actor) return [];
      if (!term.trim()) return actor.getAllBooks();
      return actor.searchBooks(term);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAllMembers() {
  const { actor, isFetching } = useActor();
  return useQuery<Member[]>({
    queryKey: ["members"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllMembers();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSearchMembers(term: string) {
  const { actor, isFetching } = useActor();
  return useQuery<Member[]>({
    queryKey: ["members", "search", term],
    queryFn: async () => {
      if (!actor) return [];
      if (!term.trim()) return actor.getAllMembers();
      return actor.searchMembers(term);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useActiveIssues() {
  const { actor, isFetching } = useActor();
  return useQuery<Issue[]>({
    queryKey: ["issues", "active"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllActiveIssues();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useOverdueIssues() {
  const { actor, isFetching } = useActor();
  return useQuery<Issue[]>({
    queryKey: ["issues", "overdue"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllOverdueIssues();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useUnpaidFines() {
  const { actor, isFetching } = useActor();
  return useQuery<Issue[]>({
    queryKey: ["fines", "unpaid"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllUnpaidFines();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useDashboardStats() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["dashboard", "stats"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getDashboardStats();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useDueDateReminders() {
  const { actor, isFetching } = useActor();
  return useQuery<Issue[]>({
    queryKey: ["dashboard", "reminders"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getDueDateReminders(BigInt(Date.now()));
    },
    enabled: !!actor && !isFetching,
  });
}

export function useMostBorrowedBooks() {
  const { actor, isFetching } = useActor();
  return useQuery<[Book, bigint][]>({
    queryKey: ["dashboard", "mostBorrowed"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMostBorrowedBooks(5n);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useBorrowingHistory(memberId: bigint | null) {
  const { actor, isFetching } = useActor();
  return useQuery<Issue[]>({
    queryKey: ["history", memberId?.toString()],
    queryFn: async () => {
      if (!actor || !memberId) return [];
      return actor.getAllBorrowingHistoryForMember(memberId);
    },
    enabled: !!actor && !isFetching && !!memberId,
  });
}

export function useCreateBook() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (d: {
      title: string;
      author: string;
      genre: string;
      bookId: string;
      totalCopies: number;
    }) =>
      actor!.createBook(
        d.title,
        d.author,
        d.genre,
        d.bookId,
        BigInt(d.totalCopies),
      ),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["books"] }),
  });
}

export function useUpdateBook() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (d: {
      id: bigint;
      title: string;
      author: string;
      genre: string;
      bookId: string;
      totalCopies: number;
    }) =>
      actor!.updateBook(
        d.id,
        d.title,
        d.author,
        d.genre,
        d.bookId,
        BigInt(d.totalCopies),
      ),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["books"] }),
  });
}

export function useDeleteBook() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: bigint) => actor!.deleteBook(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["books"] }),
  });
}

export function useCreateMember() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (d: {
      name: string;
      phone: string;
      email: string;
      membershipId: string;
      joinDate: number;
    }) =>
      actor!.createMember(
        d.name,
        d.phone,
        d.email,
        d.membershipId,
        BigInt(d.joinDate),
      ),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["members"] }),
  });
}

export function useUpdateMember() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (d: {
      id: bigint;
      name: string;
      phone: string;
      email: string;
      membershipId: string;
    }) => actor!.updateMember(d.id, d.name, d.phone, d.email, d.membershipId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["members"] }),
  });
}

export function useDeleteMember() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: bigint) => actor!.deleteMember(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["members"] }),
  });
}

export function useIssueBook() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (d: {
      memberId: bigint;
      bookId: bigint;
      issueDate: number;
      dueDate: number;
    }) =>
      actor!.issueBook(
        d.memberId,
        d.bookId,
        BigInt(d.issueDate),
        BigInt(d.dueDate),
      ),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["issues"] });
      qc.invalidateQueries({ queryKey: ["books"] });
    },
  });
}

export function useReturnBook() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (issueId: bigint) =>
      actor!.returnBook(issueId, BigInt(Date.now())),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["issues"] });
      qc.invalidateQueries({ queryKey: ["books"] });
      qc.invalidateQueries({ queryKey: ["fines"] });
    },
  });
}

export function useReserveBook() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (d: { memberId: bigint; bookId: bigint }) =>
      actor!.reserveBook(d.memberId, d.bookId, BigInt(Date.now())),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["reservations"] }),
  });
}

export function useCancelReservation() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: bigint) => actor!.cancelReservation(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["reservations"] }),
  });
}

export function usePayFine() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (issueId: bigint) =>
      actor!.payFine(issueId, BigInt(Date.now())),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["fines"] }),
  });
}

export function useReservationsByBook(bookId: bigint | null) {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["reservations", "book", bookId?.toString()],
    queryFn: async () => {
      if (!actor || !bookId) return [];
      return actor.getAllReservationsByBook(bookId);
    },
    enabled: !!actor && !isFetching && !!bookId,
  });
}
