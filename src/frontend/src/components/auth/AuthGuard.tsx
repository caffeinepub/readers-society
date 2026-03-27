import {
  type ReactNode,
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";
import type { UserProfile } from "../../backend";
import { useActor } from "../../hooks/useActor";
import { useInternetIdentity } from "../../hooks/useInternetIdentity";

interface AuthContextType {
  profile: UserProfile | null;
  setProfile: (p: UserProfile | null) => void;
  isAdmin: boolean;
  principalText: string;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>({
  profile: null,
  setProfile: () => {},
  isAdmin: false,
  principalText: "",
  logout: () => {},
});

export function useAuthContext() {
  return useContext(AuthContext);
}

interface Props {
  children: ReactNode;
  loginPage: ReactNode;
  setupPage: ReactNode;
}

export function AuthGuard({ children, loginPage, setupPage }: Props) {
  const { identity, clear, isInitializing } = useInternetIdentity();
  const { actor } = useActor();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [profileLoaded, setProfileLoaded] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    if (!actor || !identity) {
      setProfileLoaded(false);
      setProfile(null);
      return;
    }
    Promise.all([actor.getCallerUserProfile(), actor.isCallerAdmin()])
      .then(([p, admin]) => {
        setProfile(p);
        setIsAdmin(admin);
        setProfileLoaded(true);
      })
      .catch(() => setProfileLoaded(true));
  }, [actor, identity]);

  if (isInitializing) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground font-sans">
            Loading Reader&apos;s Society...
          </p>
        </div>
      </div>
    );
  }

  if (!identity) return <>{loginPage}</>;

  if (!profileLoaded) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!profile) return <>{setupPage}</>;

  const principalText = identity.getPrincipal().toString();

  return (
    <AuthContext.Provider
      value={{ profile, setProfile, isAdmin, principalText, logout: clear }}
    >
      {children}
    </AuthContext.Provider>
  );
}
