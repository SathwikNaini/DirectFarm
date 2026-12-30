import React from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { Loader2, Lock } from 'lucide-react';
import { getDashboardPathForRole, useAuth } from '../context/AuthContext';
import type { UserRole } from '../types';

interface ProtectedRouteProps {
  requiredRole?: UserRole;
  allowedRoles?: UserRole[];
  children: React.ReactNode;
}

/**
 * Role-aware ProtectedRoute backed by AuthContext (JWT + HttpOnly refresh cookie).
 * Note: Every dashboard API endpoint also enforces JWT & RBAC authorization server-side.
 */
export function ProtectedRoute({ requiredRole, allowedRoles, children }: ProtectedRouteProps) {
  const { user, isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center bg-[#FAF9F6] px-4 text-[#1A1D1A] dark:bg-[#111512] dark:text-[#F3F1EB]">
        <Loader2 className="h-6 w-6 animate-spin text-[#1B4332] dark:text-[#74C69D]" />
        <p className="mt-3 text-sm text-[#545B54] dark:text-[#A8B0A8]">
          Restoring your DirectFarm session...
        </p>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname }}
      />
    );
  }

  const roleList = allowedRoles ?? (requiredRole ? [requiredRole] : null);
  if (roleList && roleList.length > 0 && !roleList.includes(user.role)) {
    const ownDashboard = getDashboardPathForRole(user.role);
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-4 text-center">
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl border border-[#E6E2D8] bg-white text-[#1B4332] dark:border-[#28322B] dark:bg-[#181E1A] dark:text-[#74C69D]">
          <Lock className="h-5 w-5" aria-hidden="true" />
        </div>
        <h1 className="mt-4 font-display text-2xl font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
          Access Restricted
        </h1>
        <p className="mt-2 text-sm text-[#545B54] dark:text-[#A8B0A8]">
          You are signed in as <strong>{user.role}</strong> ({user.email}). This workspace is
          restricted to <strong>{roleList.join(' or ')}</strong> accounts.
        </p>
        <Link
          to={ownDashboard}
          className="mt-6 inline-flex h-11 items-center rounded-lg bg-[#1B4332] px-5 text-sm font-semibold text-white hover:bg-[#143326] dark:bg-[#40916C] dark:text-[#0D2219]"
        >
          Go to Your Dashboard
        </Link>
      </div>
    );
  }

  return <>{children}</>;
}
