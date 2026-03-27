import { Toaster } from "@/components/ui/sonner";
import { useState } from "react";
import { AuthGuard } from "./components/auth/AuthGuard";
import { AppLayout, type Page } from "./components/layout/AppLayout";
import { useActor } from "./hooks/useActor";
import { BooksPage } from "./pages/BooksPage";
import { DashboardPage } from "./pages/DashboardPage";
import { FinesPage } from "./pages/FinesPage";
import { HistoryPage } from "./pages/HistoryPage";
import { IssuesPage } from "./pages/IssuesPage";
import { LoginPage } from "./pages/LoginPage";
import { MembersPage } from "./pages/MembersPage";
import { ReservationsPage } from "./pages/ReservationsPage";
import { ReturnsPage } from "./pages/ReturnsPage";
import { SetupProfilePage } from "./pages/SetupProfilePage";

function AppContent() {
  const { actor } = useActor();
  const [activePage, setActivePage] = useState<Page>("dashboard");
  const [profileVersion, setProfileVersion] = useState(0);

  const handleProfileSetup = () => setProfileVersion((v) => v + 1);

  const renderPage = () => {
    switch (activePage) {
      case "dashboard":
        return <DashboardPage />;
      case "books":
        return <BooksPage />;
      case "members":
        return (
          <MembersPage
            onViewHistory={(_id) => {
              setActivePage("history");
            }}
          />
        );
      case "issues":
        return <IssuesPage />;
      case "returns":
        return <ReturnsPage />;
      case "reservations":
        return <ReservationsPage />;
      case "fines":
        return <FinesPage />;
      case "history":
        return <HistoryPage />;
      default:
        return <DashboardPage />;
    }
  };

  return (
    <AuthGuard
      key={profileVersion}
      loginPage={<LoginPage />}
      setupPage={
        actor ? (
          <SetupProfilePage onComplete={handleProfileSetup} />
        ) : (
          <div className="flex h-screen items-center justify-center bg-background">
            <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        )
      }
    >
      <AppLayout activePage={activePage} onNavigate={setActivePage}>
        {renderPage()}
      </AppLayout>
    </AuthGuard>
  );
}

export default function App() {
  return (
    <>
      <AppContent />
      <Toaster position="top-right" theme="dark" />
    </>
  );
}
