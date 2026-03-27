import Array "mo:core/Array";
import Map "mo:core/Map";
import Option "mo:core/Option";
import Runtime "mo:core/Runtime";
import Text "mo:core/Text";
import Nat "mo:core/Nat";
import Int "mo:core/Int";
import Iter "mo:core/Iter";
import List "mo:core/List";
import Principal "mo:core/Principal";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";

actor {

  // Authorization state - admin protected system
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // User Profile Type
  public type UserProfile = {
    name : Text;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();

  // User Profile Functions (required by frontend)
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  type Timestamp = Int;

  type Member = {
    id : Nat;
    name : Text;
    phone : Text;
    email : Text;
    membershipId : Text;
    joinDate : Timestamp;
  };

  module Member {
    public func compareByJoinDate(member1 : Member, member2 : Member) : { #less; #equal; #greater } {
      Int.compare(member1.joinDate, member2.joinDate);
    };
  };

  type Book = {
    id : Nat;
    title : Text;
    author : Text;
    genre : Text;
    bookId : Text;
    totalCopies : Nat;
    availableCopies : Nat;
  };

  module Book {
    public func compareByAvailableCopies(book1 : Book, book2 : Book) : { #less; #equal; #greater } {
      Nat.compare(book1.availableCopies, book2.availableCopies);
    };
  };

  type IssueStatus = {
    #active;
    #returned;
    #overdue;
  };

  type Issue = {
    id : Nat;
    memberId : Nat;
    bookId : Nat;
    issueDate : Timestamp;
    dueDate : Timestamp;
    returnDate : ?Timestamp;
    fineAmount : Nat;
    finePaid : Bool;
    finePaymentDate : ?Timestamp;
    status : IssueStatus;
  };

  module Issue {
    public func compareByDueDate(issue1 : Issue, issue2 : Issue) : { #less; #equal; #greater } {
      Int.compare(issue1.dueDate, issue2.dueDate);
    };

    public func compareByIssueDate(issue1 : Issue, issue2 : Issue) : { #less; #equal; #greater } {
      Int.compare(issue1.issueDate, issue2.issueDate);
    };
  };

  type ReservationStatus = {
    #waiting;
    #fulfilled;
    #cancelled;
  };

  type Reservation = {
    id : Nat;
    memberId : Nat;
    bookId : Nat;
    reservedAt : Timestamp;
    status : ReservationStatus;
  };

  module Reservation {
    public func compareByReservedAt(res1 : Reservation, res2 : Reservation) : { #less; #equal; #greater } {
      Int.compare(res1.reservedAt, res2.reservedAt);
    };
  };

  let members = Map.empty<Nat, Member>();
  let books = Map.empty<Nat, Book>();
  let issues = Map.empty<Nat, Issue>();
  let reservations = Map.empty<Nat, Reservation>();

  var nextMemberId = 1;
  var nextBookId = 1;
  var nextIssueId = 1;
  var nextReservationId = 1;

  func isCaseInsensitiveMatch(text : Text, search : Text) : Bool {
    text.toLower().contains(#text(search.toLower()));
  };

  // ===== MEMBER CRUD (Admin Only) =====

  public shared ({ caller }) func createMember(
    name : Text,
    phone : Text,
    email : Text,
    membershipId : Text,
    joinDate : Timestamp,
  ) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can create members");
    };
    let id = nextMemberId;
    nextMemberId += 1;
    let member : Member = {
      id;
      name;
      phone;
      email;
      membershipId;
      joinDate;
    };
    members.add(id, member);
    id;
  };

  public query ({ caller }) func getMember(id : Nat) : async ?Member {
    // Public read access for queries
    members.get(id);
  };

  public shared ({ caller }) func updateMember(
    id : Nat,
    name : Text,
    phone : Text,
    email : Text,
    membershipId : Text,
  ) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update members");
    };
    switch (members.get(id)) {
      case (?existing) {
        let updated : Member = {
          id = existing.id;
          name;
          phone;
          email;
          membershipId;
          joinDate = existing.joinDate;
        };
        members.add(id, updated);
        true;
      };
      case null { false };
    };
  };

  public shared ({ caller }) func deleteMember(id : Nat) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete members");
    };
    members.remove(id);
    true;
  };

  // ===== BOOK CRUD (Admin Only) =====

  public shared ({ caller }) func createBook(
    title : Text,
    author : Text,
    genre : Text,
    bookId : Text,
    totalCopies : Nat,
  ) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can create books");
    };
    let id = nextBookId;
    nextBookId += 1;
    let book : Book = {
      id;
      title;
      author;
      genre;
      bookId;
      totalCopies;
      availableCopies = totalCopies;
    };
    books.add(id, book);
    id;
  };

  public query ({ caller }) func getBook(id : Nat) : async ?Book {
    // Public read access for queries
    books.get(id);
  };

  public shared ({ caller }) func updateBook(
    id : Nat,
    title : Text,
    author : Text,
    genre : Text,
    bookId : Text,
    totalCopies : Nat,
  ) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update books");
    };
    switch (books.get(id)) {
      case (?existing) {
        let copiesDiff = if (totalCopies >= existing.totalCopies) {
          totalCopies - existing.totalCopies;
        } else {
          0;
        };
        let updated : Book = {
          id = existing.id;
          title;
          author;
          genre;
          bookId;
          totalCopies;
          availableCopies = existing.availableCopies + copiesDiff;
        };
        books.add(id, updated);
        true;
      };
      case null { false };
    };
  };

  public shared ({ caller }) func deleteBook(id : Nat) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete books");
    };
    books.remove(id);
    true;
  };

  // ===== ISSUE OPERATIONS (Admin Only) =====

  public shared ({ caller }) func issueBook(
    memberId : Nat,
    bookId : Nat,
    issueDate : Timestamp,
    dueDate : Timestamp,
  ) : async ?Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can issue books");
    };

    switch (books.get(bookId)) {
      case (?book) {
        // Check if member has a reservation
        let hasReservation = reservations.values().toArray().filter(
          func(r : Reservation) : Bool {
            r.memberId == memberId and r.bookId == bookId and r.status == #waiting;
          }
        ).size() > 0;

        if (book.availableCopies > 0 or hasReservation) {
          let id = nextIssueId;
          nextIssueId += 1;
          let issue : Issue = {
            id;
            memberId;
            bookId;
            issueDate;
            dueDate;
            returnDate = null;
            fineAmount = 0;
            finePaid = false;
            finePaymentDate = null;
            status = #active;
          };
          issues.add(id, issue);

          // Decrement available copies
          let updatedBook : Book = {
            id = book.id;
            title = book.title;
            author = book.author;
            genre = book.genre;
            bookId = book.bookId;
            totalCopies = book.totalCopies;
            availableCopies = if (book.availableCopies > 0) { book.availableCopies - 1 } else { 0 };
          };
          books.add(bookId, updatedBook);

          // Fulfill reservation if exists
          if (hasReservation) {
            for ((resId, res) in reservations.entries()) {
              if (res.memberId == memberId and res.bookId == bookId and res.status == #waiting) {
                let updatedRes : Reservation = {
                  id = res.id;
                  memberId = res.memberId;
                  bookId = res.bookId;
                  reservedAt = res.reservedAt;
                  status = #fulfilled;
                };
                reservations.add(resId, updatedRes);
              };
            };
          };

          ?id;
        } else {
          null;
        };
      };
      case null { null };
    };
  };

  public shared ({ caller }) func returnBook(
    issueId : Nat,
    returnDate : Timestamp,
  ) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can process returns");
    };

    switch (issues.get(issueId)) {
      case (?issue) {
        if (issue.status != #active) {
          return false;
        };

        // Calculate fine
        let finePerDay = 5;
        let lateDays = if (returnDate > issue.dueDate) {
          (returnDate - issue.dueDate) / (24 * 60 * 60 * 1000000000);
        } else {
          0;
        };
        let fineAmount = Int.abs(lateDays) * finePerDay;

        let updatedIssue : Issue = {
          id = issue.id;
          memberId = issue.memberId;
          bookId = issue.bookId;
          issueDate = issue.issueDate;
          dueDate = issue.dueDate;
          returnDate = ?returnDate;
          fineAmount = fineAmount;
          finePaid = fineAmount == 0;
          finePaymentDate = if (fineAmount == 0) { ?returnDate } else { null };
          status = #returned;
        };
        issues.add(issueId, updatedIssue);

        // Increment available copies
        switch (books.get(issue.bookId)) {
          case (?book) {
            let updatedBook : Book = {
              id = book.id;
              title = book.title;
              author = book.author;
              genre = book.genre;
              bookId = book.bookId;
              totalCopies = book.totalCopies;
              availableCopies = book.availableCopies + 1;
            };
            books.add(issue.bookId, updatedBook);

            // Auto-fulfill next waiting reservation
            let waitingReservations = reservations.entries().toArray().filter(
              func((id, r) : (Nat, Reservation)) : Bool {
                r.bookId == issue.bookId and r.status == #waiting;
              }
            );
            if (waitingReservations.size() > 0) {
              let sorted = waitingReservations.sort(
                func((id1, r1) : (Nat, Reservation), (id2, r2) : (Nat, Reservation)) : { #less; #equal; #greater } {
                  Reservation.compareByReservedAt(r1, r2);
                }
              );
              let (resId, res) = sorted[0];
              // Note: In a real system, you'd notify the member here
            };
          };
          case null {};
        };

        true;
      };
      case null { false };
    };
  };

  public shared ({ caller }) func payFine(
    issueId : Nat,
    paymentDate : Timestamp,
  ) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can process fine payments");
    };
    switch (issues.get(issueId)) {
      case (?issue) {
        if (issue.fineAmount == 0 or issue.finePaid) {
          return false;
        };

        let updatedIssue : Issue = {
          id = issue.id;
          memberId = issue.memberId;
          bookId = issue.bookId;
          issueDate = issue.issueDate;
          dueDate = issue.dueDate;
          returnDate = issue.returnDate;
          fineAmount = issue.fineAmount;
          finePaid = true;
          finePaymentDate = ?paymentDate;
          status = issue.status;
        };
        issues.add(issueId, updatedIssue);
        true;
      };
      case null { false };
    };
  };

  // ===== RESERVATION OPERATIONS (Admin Only) =====

  public shared ({ caller }) func reserveBook(
    memberId : Nat,
    bookId : Nat,
    reservedAt : Timestamp,
  ) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can create reservations");
    };

    let id = nextReservationId;
    nextReservationId += 1;
    let reservation : Reservation = {
      id;
      memberId;
      bookId;
      reservedAt;
      status = #waiting;
    };
    reservations.add(id, reservation);
    id;
  };

  public shared ({ caller }) func cancelReservation(reservationId : Nat) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can cancel reservations");
    };
    switch (reservations.get(reservationId)) {
      case (?reservation) {
        let updated : Reservation = {
          id = reservation.id;
          memberId = reservation.memberId;
          bookId = reservation.bookId;
          reservedAt = reservation.reservedAt;
          status = #cancelled;
        };
        reservations.add(reservationId, updated);
        true;
      };
      case null { false };
    };
  };

  // ===== SEARCH FUNCTIONS (Public Read Access) =====

  public query ({ caller }) func searchBooksByTitle(searchTerm : Text) : async [Book] {
    // Public read access
    books.values().toArray().filter(
      func(book) {
        isCaseInsensitiveMatch(book.title, searchTerm);
      }
    );
  };

  public query ({ caller }) func searchBooksByAuthor(searchTerm : Text) : async [Book] {
    // Public read access
    books.values().toArray().filter(
      func(book) {
        isCaseInsensitiveMatch(book.author, searchTerm);
      }
    );
  };

  public query ({ caller }) func searchBooksByGenre(searchTerm : Text) : async [Book] {
    // Public read access
    books.values().toArray().filter(
      func(book) {
        isCaseInsensitiveMatch(book.genre, searchTerm);
      }
    );
  };

  public query ({ caller }) func searchBooks(searchTerm : Text) : async [Book] {
    // Public read access
    books.values().toArray().filter(
      func(book) {
        isCaseInsensitiveMatch(book.title, searchTerm) or isCaseInsensitiveMatch(book.author, searchTerm) or isCaseInsensitiveMatch(book.genre, searchTerm);
      }
    );
  };

  public query ({ caller }) func searchMembers(searchTerm : Text) : async [Member] {
    // Public read access
    members.values().toArray().filter(
      func(member) {
        isCaseInsensitiveMatch(member.name, searchTerm) or isCaseInsensitiveMatch(member.membershipId, searchTerm);
      }
    );
  };

  // ===== QUERY FUNCTIONS (Public Read Access) =====

  public query ({ caller }) func getAllMembers() : async [Member] {
    // Public read access
    members.values().toArray().sort(Member.compareByJoinDate);
  };

  public query ({ caller }) func getAllBooks() : async [Book] {
    // Public read access
    books.values().toArray().sort(Book.compareByAvailableCopies);
  };

  public query ({ caller }) func getAllActiveIssues() : async [Issue] {
    // Public read access
    let activeIssues = issues.values().toArray().filter(
      func(issue) { issue.status == #active }
    );
    activeIssues.sort(Issue.compareByDueDate);
  };

  public query ({ caller }) func getAllReservationsByBook(bookId : Nat) : async [Reservation] {
    // Public read access
    let bookReservations = reservations.values().toArray().filter(
      func(reservation) { reservation.bookId == bookId }
    );
    bookReservations.sort(Reservation.compareByReservedAt);
  };

  public query ({ caller }) func getAllUnpaidFines() : async [Issue] {
    // Public read access
    let unpaidFines = issues.values().toArray().filter(
      func(issue) { issue.fineAmount > 0 and not issue.finePaid }
    );
    unpaidFines.sort(Issue.compareByIssueDate);
  };

  public query ({ caller }) func getAllBorrowingHistoryForMember(memberId : Nat) : async [Issue] {
    // Public read access
    let memberIssues = issues.values().toArray().filter(
      func(issue) { issue.memberId == memberId }
    );
    memberIssues.sort(Issue.compareByIssueDate);
  };

  public query ({ caller }) func getAllOverdueIssues() : async [Issue] {
    // Public read access
    let overdueIssues = issues.values().toArray().filter(
      func(issue) { issue.status == #overdue }
    );
    overdueIssues.sort(Issue.compareByDueDate);
  };

  public query ({ caller }) func getAvailableCopies(bookId : Nat) : async ?Nat {
    // Public read access
    books.get(bookId).map(func(book) { book.availableCopies });
  };

  // ===== DASHBOARD STATS (Public Read Access) =====

  public query ({ caller }) func getDashboardStats() : async {
    totalBooks : Nat;
    totalMembers : Nat;
    totalIssued : Nat;
    totalOverdue : Nat;
  } {
    // Public read access
    let totalBooks = books.size();
    let totalMembers = members.size();
    let totalIssued = issues.values().toArray().filter(
      func(issue) { issue.status == #active }
    ).size();
    let totalOverdue = issues.values().toArray().filter(
      func(issue) { issue.status == #overdue }
    ).size();

    {
      totalBooks;
      totalMembers;
      totalIssued;
      totalOverdue;
    };
  };

  public query ({ caller }) func getMostBorrowedBooks(limit : Nat) : async [(Book, Nat)] {
    // Public read access
    let bookIssueCounts = Map.empty<Nat, Nat>();

    for (issue in issues.values()) {
      let currentCount = bookIssueCounts.get(issue.bookId).get(0);
      bookIssueCounts.add(issue.bookId, currentCount + 1);
    };

    let bookCountPairs = bookIssueCounts.entries().toArray().filterMap(
      func((bookId, count) : (Nat, Nat)) : ?(Book, Nat) {
        books.get(bookId).map(func(book) { (book, count) });
      }
    );

    let sorted = bookCountPairs.sort(
      func((b1, c1) : (Book, Nat), (b2, c2) : (Book, Nat)) : { #less; #equal; #greater } {
        Nat.compare(c2, c1);
      }
    );

    let resultLimit = Nat.min(limit, sorted.size());
    Array.tabulate<(Book, Nat)>(resultLimit, func(i) { sorted[i] });
  };

  public query ({ caller }) func getDueDateReminders(currentTime : Timestamp) : async [Issue] {
    // Public read access
    let twoDaysInNanos = 2 * 24 * 60 * 60 * 1000000000;
    let reminderThreshold = currentTime + twoDaysInNanos;

    let reminders = issues.values().toArray().filter(
      func(issue) {
        issue.status == #active and issue.dueDate <= reminderThreshold and issue.dueDate >= currentTime;
      }
    );
    reminders.sort(Issue.compareByDueDate);
  };
};
