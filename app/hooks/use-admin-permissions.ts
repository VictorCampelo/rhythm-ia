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
    isLoading: status === 'loading',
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

    const fetchPermissions = async () => {
      try {
        const response = await fetch(
          `/api/admin/check-permission?email=${encodeURIComponent(session.user.email)}`
        );
        const data = await response.json();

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
  }, [session, status]);

  return permissions;
}
