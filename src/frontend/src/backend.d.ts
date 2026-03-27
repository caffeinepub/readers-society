import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type Timestamp = bigint;
export interface Reservation {
    id: bigint;
    status: ReservationStatus;
    memberId: bigint;
    bookId: bigint;
    reservedAt: Timestamp;
}
export interface Member {
    id: bigint;
    joinDate: Timestamp;
    name: string;
    email: string;
    membershipId: string;
    phone: string;
}
export interface Issue {
    id: bigint;
    issueDate: Timestamp;
    status: IssueStatus;
    memberId: bigint;
    fineAmount: bigint;
    finePaid: boolean;
    dueDate: Timestamp;
    bookId: bigint;
    finePaymentDate?: Timestamp;
    returnDate?: Timestamp;
}
export interface Book {
    id: bigint;
    title: string;
    availableCopies: bigint;
    bookId: string;
    author: string;
    totalCopies: bigint;
    genre: string;
}
export interface UserProfile {
    name: string;
}
export enum IssueStatus {
    active = "active",
    overdue = "overdue",
    returned = "returned"
}
export enum ReservationStatus {
    cancelled = "cancelled",
    fulfilled = "fulfilled",
    waiting = "waiting"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    cancelReservation(reservationId: bigint): Promise<boolean>;
    createBook(title: string, author: string, genre: string, bookId: string, totalCopies: bigint): Promise<bigint>;
    createMember(name: string, phone: string, email: string, membershipId: string, joinDate: Timestamp): Promise<bigint>;
    deleteBook(id: bigint): Promise<boolean>;
    deleteMember(id: bigint): Promise<boolean>;
    getAllActiveIssues(): Promise<Array<Issue>>;
    getAllBooks(): Promise<Array<Book>>;
    getAllBorrowingHistoryForMember(memberId: bigint): Promise<Array<Issue>>;
    getAllMembers(): Promise<Array<Member>>;
    getAllOverdueIssues(): Promise<Array<Issue>>;
    getAllReservationsByBook(bookId: bigint): Promise<Array<Reservation>>;
    getAllUnpaidFines(): Promise<Array<Issue>>;
    getAvailableCopies(bookId: bigint): Promise<bigint | null>;
    getBook(id: bigint): Promise<Book | null>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getDashboardStats(): Promise<{
        totalIssued: bigint;
        totalOverdue: bigint;
        totalBooks: bigint;
        totalMembers: bigint;
    }>;
    getDueDateReminders(currentTime: Timestamp): Promise<Array<Issue>>;
    getMember(id: bigint): Promise<Member | null>;
    getMostBorrowedBooks(limit: bigint): Promise<Array<[Book, bigint]>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    issueBook(memberId: bigint, bookId: bigint, issueDate: Timestamp, dueDate: Timestamp): Promise<bigint | null>;
    payFine(issueId: bigint, paymentDate: Timestamp): Promise<boolean>;
    reserveBook(memberId: bigint, bookId: bigint, reservedAt: Timestamp): Promise<bigint>;
    returnBook(issueId: bigint, returnDate: Timestamp): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    searchBooks(searchTerm: string): Promise<Array<Book>>;
    searchBooksByAuthor(searchTerm: string): Promise<Array<Book>>;
    searchBooksByGenre(searchTerm: string): Promise<Array<Book>>;
    searchBooksByTitle(searchTerm: string): Promise<Array<Book>>;
    searchMembers(searchTerm: string): Promise<Array<Member>>;
    updateBook(id: bigint, title: string, author: string, genre: string, bookId: string, totalCopies: bigint): Promise<boolean>;
    updateMember(id: bigint, name: string, phone: string, email: string, membershipId: string): Promise<boolean>;
}
