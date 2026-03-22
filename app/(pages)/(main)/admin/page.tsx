'use client';

import { useIntl } from '@/providers/IntlProvider';
import { Clock, Music, ShieldCheck, Users } from 'lucide-react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

interface AdminStats {
  totalUsers: number;
  totalMusic: number;
  activeConversions: number;
  pendingModeration: number;
}

export default function AdminDashboardPage() {
  const { t } = useIntl();
  const { data: session, status } = useSession();
  const router = useRouter();
  const [isAdmin, setIsAdmin] = useState(false);
  const [stats, setStats] = useState<AdminStats>({
    totalUsers: 0,
    totalMusic: 0,
    activeConversions: 0,
    pendingModeration: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin');
      return;
    }

    if (status === 'authenticated') {
      checkAdminAccess();
    }
  }, [status, router]);

  const checkAdminAccess = async () => {
    try {
      const response = await fetch('/api/admin/check-permission');
      const result = await response.json();

      if (!result.success || !result.data?.isAdmin) {
        router.push('/');
        return;
      }

      setIsAdmin(true);
      fetchStats();
    } catch (error) {
      console.error('Error checking admin permissions:', error);
      router.push('/');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/admin/stats');
      const data = await response.json();
      setStats(data);
    } catch (error) {
      console.error('Error fetching admin stats:', error);
    }
  };

  if (loading || status === 'loading') {
    return (
      <div className='min-h-screen bg-black flex items-center justify-center'>
        <div className='text-white'>{t('loading', 'common')}</div>
      </div>
    );
  }

  if (!isAdmin) {
    return null;
  }

  const adminSections = [
    {
      title: t('dashboard.sections.manageAdmins.title', 'admin'),
      description: t('dashboard.sections.manageAdmins.description', 'admin'),
      icon: ShieldCheck,
      href: '/admin/manage-admins',
      color: 'from-purple-500 to-pink-500',
    },
    {
      title: t('dashboard.sections.musicCuration.title', 'admin'),
      description: t('dashboard.sections.musicCuration.description', 'admin'),
      icon: Music,
      href: '/admin/music-curation',
      color: 'from-blue-500 to-cyan-500',
    },
    {
      title: t('dashboard.sections.conversionAudit.title', 'admin'),
      description: t('dashboard.sections.conversionAudit.description', 'admin'),
      icon: Clock,
      href: '/admin/conversion-audit',
      color: 'from-green-500 to-teal-500',
    },
    {
      title: t('dashboard.sections.userManagement.title', 'admin'),
      description: t('dashboard.sections.userManagement.description', 'admin'),
      icon: Users,
      href: '/admin/users',
      color: 'from-yellow-500 to-orange-500',
    },
  ];

  return (
    <div className='min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900'>
      <div className='container mx-auto px-4 py-8'>
        <div className='mb-8'>
          <h1 className='text-3xl font-bold text-white mb-2 uppercase tracking-tighter'>
            {t('dashboard.title', 'admin')}
          </h1>
          <p className='text-gray-400'>
            {t('dashboard.welcome', 'admin')}, {session?.user?.name || 'Admin'}
          </p>
        </div>

        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8'>
          <StatCard
            title={t('dashboard.stats.totalUsers', 'admin')}
            value={stats.totalUsers}
            icon={Users}
            color='from-blue-500 to-blue-600'
          />
          <StatCard
            title={t('dashboard.stats.totalMusic', 'admin')}
            value={stats.totalMusic}
            icon={Music}
            color='from-purple-500 to-purple-600'
          />
          <StatCard
            title={t('dashboard.stats.activeConversions', 'admin')}
            value={stats.activeConversions}
            icon={Clock}
            color='from-green-500 to-green-600'
          />
          <StatCard
            title={t('dashboard.stats.pendingModeration', 'admin')}
            value={stats.pendingModeration}
            icon={ShieldCheck}
            color='from-yellow-500 to-yellow-600'
          />
        </div>

        <h2 className='text-2xl font-bold text-white mb-6 uppercase tracking-tighter'>
          {t('dashboard.title', 'admin')}
        </h2>

        <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
          {adminSections.map(section => (
            <Link
              key={section.href}
              href={section.href}
              className='group relative overflow-hidden rounded-xl bg-gray-800/50 backdrop-blur-lg border border-white/10 p-6 hover:border-white/20 transition-all hover:scale-105'
            >
              <div
                className={`absolute inset-0 bg-gradient-to-br ${section.color} opacity-0 group-hover:opacity-10 transition-opacity`}
              />
              <div className='relative'>
                <div
                  className={`inline-flex p-3 rounded-lg bg-gradient-to-br ${section.color} mb-4`}
                >
                  <section.icon className='w-6 h-6 text-white' />
                </div>
                <h3 className='text-xl font-bold text-white mb-2'>
                  {section.title}
                </h3>
                <p className='text-gray-400'>{section.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  icon: Icon,
  color,
}: {
  title: string;
  value: number;
  icon: any;
  color: string;
}) {
  return (
    <div className='bg-gray-800/50 backdrop-blur-lg border border-white/10 rounded-xl p-6'>
      <div className='flex items-center justify-between mb-4'>
        <div
          className={`inline-flex p-2 rounded-lg bg-gradient-to-br ${color}`}
        >
          <Icon className='w-5 h-5 text-white' />
        </div>
      </div>
      <div className='text-3xl font-bold text-white mb-1'>{value}</div>
      <div className='text-sm text-gray-400'>{title}</div>
    </div>
  );
}
