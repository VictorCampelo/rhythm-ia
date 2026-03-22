'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useIntl } from '@/providers/IntlProvider';
import {
  AlertTriangle,
  CheckCircle,
  Clock,
  Search,
  Shield,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

interface ConversionAuditEntry {
  id: string;
  timestamp: Date;
  adminEmail: string;
  originalSongId: string;
  newSongId: string;
  conversionReason: string;
  isValid: boolean;
  errors: string[];
  warnings: string[];
  riskLevel: 'low' | 'medium' | 'high';
}

export default function ConversionAuditPage() {
  const { t } = useIntl();
  const [audits, setAudits] = useState<ConversionAuditEntry[]>([]);
  const [filteredAudits, setFilteredAudits] = useState<ConversionAuditEntry[]>(
    []
  );
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRisk, setFilterRisk] = useState<
    'all' | 'low' | 'medium' | 'high'
  >('all');

  useEffect(() => {
    fetchAuditLogs();
  }, []);

  useEffect(() => {
    filterAudits();
  }, [audits, searchTerm, filterRisk]);

  const fetchAuditLogs = async () => {
    setLoading(true);
    try {
      // Em produção, isso seria uma chamada para uma API de auditoria
      // Por enquanto, vamos simular dados de auditoria
      const mockAudits: ConversionAuditEntry[] = [
        {
          id: 'audit_1',
          timestamp: new Date(Date.now() - 86400000), // 1 dia atrás
          adminEmail: 'admin@example.com',
          originalSongId: 'user_music_123',
          newSongId: 'sys_music_456',
          conversionReason: 'community_popular',
          isValid: true,
          errors: [],
          warnings: ['Low play count'],
          riskLevel: 'low',
        },
        {
          id: 'audit_2',
          timestamp: new Date(Date.now() - 172800000), // 2 dias atrás
          adminEmail: 'moderator@example.com',
          originalSongId: 'user_music_456',
          newSongId: 'sys_music_789',
          conversionReason: 'editorial_choice',
          isValid: false,
          errors: [
            'Potential copyright issue: Artist name matches known copyrighted artist',
          ],
          warnings: [],
          riskLevel: 'high',
        },
        {
          id: 'audit_3',
          timestamp: new Date(Date.now() - 259200000), // 3 dias atrás
          adminEmail: 'curator@example.com',
          originalSongId: 'user_music_789',
          newSongId: 'sys_music_012',
          conversionReason: 'quality_content',
          isValid: true,
          errors: [],
          warnings: [],
          riskLevel: 'low',
        },
      ];

      setAudits(mockAudits);
    } catch (error) {
      console.error('Error:', error);
      toast.error(t('conversionAudit.messages.fetchError', 'admin'));
    } finally {
      setLoading(false);
    }
  };

  const filterAudits = () => {
    let result = [...audits];

    // Filtrar por termo de busca
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(
        audit =>
          audit.adminEmail.toLowerCase().includes(term) ||
          audit.originalSongId.toLowerCase().includes(term) ||
          audit.newSongId.toLowerCase().includes(term) ||
          audit.conversionReason.toLowerCase().includes(term) ||
          audit.errors.some(error => error.toLowerCase().includes(term)) ||
          audit.warnings.some(warning => warning.toLowerCase().includes(term))
      );
    }

    // Filtrar por nível de risco
    if (filterRisk !== 'all') {
      result = result.filter(audit => audit.riskLevel === filterRisk);
    }

    setFilteredAudits(result);
  };

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'high':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low':
        return 'bg-green-100 text-green-800 border-green-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (isValid: boolean) => {
    if (isValid) {
      return <CheckCircle className='w-4 h-4 text-green-500' />;
    }
    return <AlertTriangle className='w-4 h-4 text-red-500' />;
  };

  return (
    <div className='container mx-auto p-6 space-y-6'>
      <div className='flex items-center justify-between'>
        <div>
          <h1 className='text-3xl font-bold uppercase tracking-tighter'>
            {t('conversionAudit.title', 'admin')}
          </h1>
          <p className='text-muted-foreground'>
            {t('conversionAudit.subtitle', 'admin')}
          </p>
        </div>
        <Button onClick={fetchAuditLogs}>
          <Clock className='w-4 h-4 mr-2' />
          {t('conversionAudit.refresh', 'admin')}
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>{t('conversionAudit.filters.title', 'admin')}</CardTitle>
          <CardDescription>
            {t('conversionAudit.filters.description', 'admin')}
          </CardDescription>
        </CardHeader>
        <CardContent className='flex flex-col sm:flex-row gap-4'>
          <div className='flex-1'>
            <Label>{t('conversionAudit.filters.search', 'admin')}</Label>
            <div className='relative'>
              <Search className='absolute left-2 top-2.5 h-4 w-4 text-muted-foreground' />
              <Input
                placeholder={t('conversionAudit.filters.search', 'admin')}
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className='pl-8'
              />
            </div>
          </div>
          <div>
            <Label>{t('conversionAudit.filters.risk', 'admin')}</Label>
            <select
              value={filterRisk}
              onChange={e => setFilterRisk(e.target.value as any)}
              className='w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50'
            >
              <option value='all'>
                {t('conversionAudit.filters.allRisks', 'admin')}
              </option>
              <option value='low'>
                {t('conversionAudit.filters.low', 'admin')}
              </option>
              <option value='medium'>
                {t('conversionAudit.filters.medium', 'admin')}
              </option>
              <option value='high'>
                {t('conversionAudit.filters.high', 'admin')}
              </option>
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Audit Table */}
      <Card>
        <CardHeader>
          <CardTitle>
            {t('conversionAudit.table.title', 'admin', {
              count: filteredAudits.length.toString(),
            })}
          </CardTitle>
          <CardDescription>
            {t('conversionAudit.table.description', 'admin')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className='flex items-center justify-center py-8'>
              <div className='animate-spin rounded-full h-8 w-8 border-b-2 border-primary'></div>
            </div>
          ) : filteredAudits.length === 0 ? (
            <div className='text-center py-8 text-muted-foreground'>
              <Shield className='w-12 h-12 mx-auto mb-4' />
              <p>{t('conversionAudit.table.noResults', 'admin')}</p>
            </div>
          ) : (
            <div className='rounded-md border overflow-hidden'>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>
                      {t('conversionAudit.table.date', 'admin')}
                    </TableHead>
                    <TableHead>
                      {t('conversionAudit.table.admin', 'admin')}
                    </TableHead>
                    <TableHead>
                      {t('conversionAudit.table.original', 'admin')}
                    </TableHead>
                    <TableHead>
                      {t('conversionAudit.table.new', 'admin')}
                    </TableHead>
                    <TableHead>
                      {t('conversionAudit.table.reason', 'admin')}
                    </TableHead>
                    <TableHead>
                      {t('conversionAudit.table.status', 'admin')}
                    </TableHead>
                    <TableHead>
                      {t('conversionAudit.table.risk', 'admin')}
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredAudits.map(audit => (
                    <TableRow key={audit.id}>
                      <TableCell className='font-medium'>
                        {audit.timestamp.toLocaleString()}
                      </TableCell>
                      <TableCell>
                        <div className='font-medium'>{audit.adminEmail}</div>
                      </TableCell>
                      <TableCell>
                        <div className='font-mono text-xs'>
                          {audit.originalSongId}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className='font-mono text-xs'>
                          {audit.newSongId}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant='secondary'
                          className='text-xs capitalize'
                        >
                          {audit.conversionReason.replace('_', ' ')}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className='flex items-center gap-2'>
                          {getStatusIcon(audit.isValid)}
                          <span className='capitalize'>
                            {audit.isValid
                              ? t('conversionAudit.table.valid', 'admin')
                              : t('conversionAudit.table.invalid', 'admin')}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={getRiskColor(audit.riskLevel)}>
                          <span className='capitalize'>
                            {t(
                              `conversionAudit.filters.${audit.riskLevel}`,
                              'admin'
                            )}
                          </span>
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Summary Cards */}
      <div className='grid grid-cols-1 md:grid-cols-4 gap-4'>
        <Card>
          <CardHeader className='pb-2'>
            <CardTitle className='text-sm font-medium'>
              {t('conversionAudit.summary.total', 'admin')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>{audits.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='pb-2'>
            <CardTitle className='text-sm font-medium'>
              {t('conversionAudit.summary.success', 'admin')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold text-green-600'>
              {audits.filter(a => a.isValid).length}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='pb-2'>
            <CardTitle className='text-sm font-medium'>
              {t('conversionAudit.summary.flagged', 'admin')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold text-red-600'>
              {audits.filter(a => !a.isValid).length}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='pb-2'>
            <CardTitle className='text-sm font-medium'>
              {t('conversionAudit.summary.highRisk', 'admin')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold text-yellow-600'>
              {audits.filter(a => a.riskLevel === 'high').length}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
