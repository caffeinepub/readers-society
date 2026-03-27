# Reader's Society – Library Management System

## Current State
New project. No existing code.

## Requested Changes (Diff)

### Add
- Admin authentication (login/logout with session)
- Member management: add/edit/delete members (Name, Phone, Email, Membership ID, Join Date)
- Book management: add/edit/delete books (Title, Author, Genre, Book ID, Total Copies, Available Copies)
- Book issue system: assign books to members, track Issue Date & Due Date, auto-update availability
- Return & Fine system: calculate fine (Late Days × ₹5/day default), show fine before confirmation
- Book reservation: reserve unavailable books, maintain waiting list per book
- Fine payment tracking: mark fines paid/unpaid, store payment date
- Borrowing history: full history per member with return status and delays
- Search & filters: books (title/author/genre), members (name/ID)
- Dashboard: stats (total books, members, issued, overdue), most borrowed books chart
- Due date reminders shown in dashboard (books due within 2 days)
- Branding: Ink and Imagination logo on login page, dashboard header

### Modify
N/A

### Remove
N/A

## Implementation Plan

### Backend (Motoko)
- Member record: id, name, phone, email, membershipId, joinDate
- Book record: id, title, author, genre, bookId, totalCopies, availableCopies
- Issue record: id, memberId, bookId, issueDate, dueDate, returnDate, fineAmount, finePaid, finePaymentDate, status (active/returned/overdue)
- Reservation record: id, memberId, bookId, reservedAt, status (waiting/fulfilled/cancelled)
- CRUD for members, books
- Issue book: decrement availableCopies, create issue record
- Return book: compute fine if late, increment availableCopies, fulfill next reservation if any
- Pay fine: update finePaid + finePaymentDate
- Queries: borrowing history by member, search books/members, dashboard stats, overdue list, reservations waiting list
- Admin auth: hardcoded admin credentials or simple password check

### Frontend (React)
- Login page with logo
- Sidebar layout with nav sections
- Dashboard page with stats cards and overdue/reminder alerts
- Books page with search, table, add/edit modal
- Members page with search, table, add/edit modal
- Issues page: issue book form, active issues table
- Returns page: select issue, show fine, confirm return
- Reservations page: reserve a book, view waiting list
- Fines page: list fines, mark as paid
- History page: per-member borrowing history
