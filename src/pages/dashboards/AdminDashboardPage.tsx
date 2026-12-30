import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { dashboardApi, extractApiError } from '../../services/api';

interface AdminMetrics {
  totalUsers: number;
  pendingFarmers: number;
  totalProducts: number;
  totalCategories: number;
}

interface AdminUserRow {
  id: string;
  fullName: string;
  email: string;
  role: string;
  isActive: boolean;
  createdAt: string;
  farmerProfile: { district: string; verificationStatus: string } | null;
  businessProfile: { district: string; verificationStatus: string } | null;
}

export function AdminDashboardPage() {
  const [metrics, setMetrics] = useState<AdminMetrics | null>(null);
  const [recentUsers, setRecentUsers] = useState<AdminUserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const data = await dashboardApi.getAdminDashboard();
        if (!active) return;
        setMetrics(data.metrics);
        setRecentUsers(data.recentUsers);
        setError(null);
      } catch (err) {
        if (!active) return;
        setError(extractApiError(err).message);
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <DashboardLayout
      role="ADMIN"
      title="Admin Operations Console"
      subtitle="Live MySQL database counts and user directory protected by server-side ADMIN RBAC"
    >
      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-200">
          {error}
        </div>
      )}

      {/* Live MySQL Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Registered Users', value: metrics?.totalUsers },
          { label: 'Pending Farmer Verifications', value: metrics?.pendingFarmers },
          { label: 'Database Products', value: metrics?.totalProducts },
          { label: 'Active Categories', value: metrics?.totalCategories },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-xl border border-[#E6E2D8] bg-white p-5 dark:border-[#28322B] dark:bg-[#181E1A]"
          >
            <p className="text-xs font-medium text-[#6B726B] dark:text-[#8E988E]">{kpi.label}</p>
            <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[#1A1D1A] dark:text-[#F3F1EB]">
              {loading ? '—' : (kpi.value ?? 0)}
            </p>
            <p className="mt-1 text-xs text-[#545B54] dark:text-[#A8B0A8]">Live MySQL count</p>
          </div>
        ))}
      </div>

      {/* Recent Registered Users */}
      <section className="mt-8">
        <h2 className="font-display text-xl font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
          Recent Registered Accounts
        </h2>
        {loading ? (
          <div className="mt-4 flex items-center gap-2 text-sm text-[#545B54] dark:text-[#A8B0A8]">
            <Loader2 className="h-4 w-4 animate-spin" />
            Fetching records from directfarm MySQL database...
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto rounded-xl border border-[#E6E2D8] bg-white dark:border-[#28322B] dark:bg-[#181E1A]">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-[#E6E2D8] bg-[#F2EFE9]/70 text-xs font-semibold text-[#545B54] dark:border-[#28322B] dark:bg-[#141915] dark:text-[#A8B0A8]">
                <tr>
                  <th className="px-5 py-3">Full Name</th>
                  <th className="px-5 py-3">Email</th>
                  <th className="px-5 py-3">Role</th>
                  <th className="px-5 py-3">District</th>
                  <th className="px-5 py-3">Verification / Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0ECE3] dark:divide-[#242D27]">
                {recentUsers.map((u) => (
                  <tr key={u.id}>
                    <td className="px-5 py-3.5 font-medium text-[#1A1D1A] dark:text-[#F3F1EB]">
                      {u.fullName}
                    </td>
                    <td className="px-5 py-3.5 text-[#545B54] dark:text-[#A8B0A8]">{u.email}</td>
                    <td className="px-5 py-3.5 font-mono text-xs text-[#1A1D1A] dark:text-[#F3F1EB]">
                      {u.role}
                    </td>
                    <td className="px-5 py-3.5 text-[#545B54] dark:text-[#A8B0A8]">
                      {u.farmerProfile?.district || u.businessProfile?.district || '—'}
                    </td>
                    <td className="px-5 py-3.5 text-xs font-medium text-[#1B4332] dark:text-[#74C69D]">
                      {u.farmerProfile?.verificationStatus ||
                        u.businessProfile?.verificationStatus ||
                        (u.isActive ? 'ACTIVE' : 'INACTIVE')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </DashboardLayout>
  );
}
