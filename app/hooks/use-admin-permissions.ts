import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';

export interface AdminPermissions {
  isAdmin: boolean;
  role: string | null;
  permissions: string[];
  isLoading: boolean;
  error: string | null;
}

export function useAdminPermissions(): AdminPermissions {
  const { data: session, status } = useSession();
  const [permissions, setPermissions] = useState<AdminPermissions>({
    isAdmin: false,
    role: null,
    permissions: [],
    isLoading: true,
    error: null,
  });

  useEffect(() => {
    if (status === 'loading') {
      setPermissions(prev => ({ ...prev, isLoading: true }));
      return;
    }

    if (!session?.user?.email) {
      setPermissions({
        isAdmin: false,
        role: null,
        permissions: [],
        isLoading: false,
        error: null,
      });
      return;
    }

    setPermissions(prev => ({
      ...prev,
      isLoading: true,
      error: null,
    }));

    let isMounted = true;

    const fetchPermissions = async () => {
      try {
        const response = await fetch(
          `/api/admin/check-permission?email=${encodeURIComponent(session.user.email)}`
        );
        const data = await response.json();

        if (!isMounted) {
          return;
        }

        if (data.success) {
          setPermissions({
            isAdmin: data.data.isAdmin,
            role: data.data.role,
            permissions: data.data.permissions || [],
            isLoading: false,
            error: null,
          });
        } else {
          setPermissions({
            isAdmin: false,
            role: null,
            permissions: [],
            isLoading: false,
            error: data.error?.message || 'Failed to fetch permissions',
          });
        }
      } catch (error) {
        if (!isMounted) {
          return;
        }

        setPermissions({
          isAdmin: false,
          role: null,
          permissions: [],
          isLoading: false,
          error: error instanceof Error ? error.message : 'Unknown error',
        });
      }
    };

    fetchPermissions();

    return () => {
      isMounted = false;
    };
  }, [session, status]);

  return permissions;
}
