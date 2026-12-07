"use client";

import { api } from "@/lib/axios/client";
import { useAuth } from "@/context/auth/AuthContext";
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

export type ManagedOrganization = {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  timezone?: string;
  logo?: { url?: string };
  createdAt?: string;
};

type OrganizationsResponse = {
  data?: ManagedOrganization[];
  pagination?: { hasNextPage?: boolean };
};

type ManagerContextValue = {
  organizations: ManagedOrganization[];
  isLoadingOrganizations: boolean;
  hasOrganizationError: boolean;
  refreshOrganizations: () => Promise<void>;
};

const PAGE_SIZE = 50;

const ManagerContext = createContext<ManagerContextValue | undefined>(
  undefined,
);

export function ManagerProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const managerId = user?.role === "manager" ? user._id : null;
  const [organizationState, setOrganizationState] = useState<{
    managerId: string | null;
    organizations: ManagedOrganization[];
  }>({ managerId: null, organizations: [] });
  const [isLoadingOrganizations, setIsLoadingOrganizations] = useState(true);
  const [hasOrganizationError, setHasOrganizationError] = useState(false);
  const requestId = useRef(0);

  const refreshOrganizations = useCallback(async () => {
    const currentRequestId = ++requestId.current;

    if (!managerId) {
      setOrganizationState({ managerId: null, organizations: [] });
      setHasOrganizationError(false);
      setIsLoadingOrganizations(false);
      return;
    }

    setIsLoadingOrganizations(true);
    setHasOrganizationError(false);

    try {
      const allOrganizations: ManagedOrganization[] = [];
      let skip = 0;
      let hasNextPage = true;

      while (hasNextPage) {
        const response = await api.get<OrganizationsResponse>(
          "/api/organizations/managed",
          {
            params: { skip, limit: PAGE_SIZE, sortBy: "name", order: "asc" },
          },
        );
        const page = Array.isArray(response.data?.data)
          ? response.data.data
          : [];

        allOrganizations.push(...page);
        hasNextPage = Boolean(response.data?.pagination?.hasNextPage);

        // Stop if the endpoint returns inconsistent pagination metadata.
        if (hasNextPage && page.length === 0) {
          throw new Error("Managed organization pagination did not advance");
        }
        skip += page.length;
      }

      if (requestId.current === currentRequestId) {
        setOrganizationState({ managerId, organizations: allOrganizations });
      }
    } catch {
      if (requestId.current === currentRequestId) {
        setHasOrganizationError(true);
      }
    } finally {
      if (requestId.current === currentRequestId) {
        setIsLoadingOrganizations(false);
      }
    }
  }, [managerId]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refreshOrganizations();
  }, [refreshOrganizations]);

  const value = useMemo(
    () => ({
      organizations:
        organizationState.managerId === managerId
          ? organizationState.organizations
          : [],
      isLoadingOrganizations,
      hasOrganizationError,
      refreshOrganizations,
    }),
    [
      organizationState,
      managerId,
      isLoadingOrganizations,
      hasOrganizationError,
      refreshOrganizations,
    ],
  );

  return (
    <ManagerContext.Provider value={value}>{children}</ManagerContext.Provider>
  );
}

export function useManager() {
  const context = useContext(ManagerContext);
  if (!context) {
    throw new Error("useManager must be used within a ManagerProvider");
  }
  return context;
}
