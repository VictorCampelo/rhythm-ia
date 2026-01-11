'use client';

import { useState, useEffect } from 'react';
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Search, Plus, Trash2, Edit, CheckCircle, XCircle } from 'lucide-react';

interface AdminUser {
  email: string;
  name: string;
  role: 'admin' | 'moderator' | 'curator';
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
}

export default function ManageAdminsPage() {
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [filteredAdmins, setFilteredAdmins] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [activeFilter, setActiveFilter] = useState<string>('all');
  const [showAddForm, setShowAddForm] = useState(false);

  // Form states
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminName, setNewAdminName] = useState('');
  const [newAdminRole, setNewAdminRole] = useState<
    'admin' | 'moderator' | 'curator'
  >('moderator');

  useEffect(() => {
    fetchAdmins();
  }, []);

  useEffect(() => {
    filterAdmins();
  }, [admins, searchTerm, roleFilter, activeFilter]);

  const fetchAdmins = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/admin/manage-admins');
      const data = await response.json();

      if (data.success) {
        setAdmins(data.data.users);
      } else {
        toast.error(data.error?.message || 'Failed to fetch admins');
      }
    } catch (error) {
      toast.error('Error fetching admins');
    } finally {
      setLoading(false);
    }
  };

  const filterAdmins = () => {
    let result = [...admins];

    // Filter by search term
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(
        admin =>
          admin.email.toLowerCase().includes(term) ||
          admin.name.toLowerCase().includes(term) ||
          admin.role.toLowerCase().includes(term) ||
          admin.createdBy.toLowerCase().includes(term)
      );
    }

    // Filter by role
    if (roleFilter !== 'all') {
      result = result.filter(admin => admin.role === roleFilter);
    }

    // Filter by active status
    if (activeFilter !== 'all') {
      result = result.filter(
        admin => admin.isActive === (activeFilter === 'true')
      );
    }

    setFilteredAdmins(result);
  };

  const handleAddAdmin = async () => {
    if (!newAdminEmail || !newAdminRole) {
      toast.error('Email and role are required');
      return;
    }

    try {
      const response = await fetch('/api/admin/manage-admins', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: newAdminEmail,
          name: newAdminName || undefined,
          role: newAdminRole,
        }),
      });

      const data = await response.json();

      if (data.success) {
        toast.success('Admin added successfully');
        setNewAdminEmail('');
        setNewAdminName('');
        setNewAdminRole('moderator');
        setShowAddForm(false);
        fetchAdmins(); // Refresh the list
      } else {
        toast.error(data.error?.message || 'Failed to add admin');
      }
    } catch (error) {
      toast.error('Error adding admin');
    }
  };

  const handleToggleActive = async (email: string, currentStatus: boolean) => {
    try {
      const response = await fetch('/api/admin/manage-admins', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          update: {
            isActive: !currentStatus,
          },
        }),
      });

      const data = await response.json();

      if (data.success) {
        toast.success(
          `Admin ${!currentStatus ? 'activated' : 'deactivated'} successfully`
        );
        fetchAdmins(); // Refresh the list
      } else {
        toast.error(data.error?.message || 'Failed to update admin status');
      }
    } catch (error) {
      toast.error('Error updating admin status');
    }
  };

  const handleDeleteAdmin = async (email: string) => {
    if (
      !confirm(
        `Are you sure you want to remove ${email} from admin list? This action cannot be undone.`
      )
    ) {
      return;
    }

    try {
      const response = await fetch(
        `/api/admin/manage-admins?email=${encodeURIComponent(email)}`,
        {
          method: 'DELETE',
        }
      );

      const data = await response.json();

      if (data.success) {
        toast.success('Admin removed successfully');
        fetchAdmins(); // Refresh the list
      } else {
        toast.error(data.error?.message || 'Failed to remove admin');
      }
    } catch (error) {
      toast.error('Error removing admin');
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'moderator':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'curator':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className='container mx-auto p-6 space-y-6'>
      <div className='flex items-center justify-between'>
        <div>
          <h1 className='text-3xl font-bold'>Manage Admins</h1>
          <p className='text-muted-foreground'>
            Add, remove, and manage administrators for the platform
          </p>
        </div>
        <Button onClick={() => setShowAddForm(!showAddForm)}>
          <Plus className='w-4 h-4 mr-2' />
          Add Admin
        </Button>
      </div>

      {/* Add Admin Form */}
      {showAddForm && (
        <Card>
          <CardHeader>
            <CardTitle>Add New Admin</CardTitle>
            <CardDescription>
              Add a new administrator to the system
            </CardDescription>
          </CardHeader>
          <CardContent className='space-y-4'>
            <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
              <div className='space-y-2'>
                <Label htmlFor='email'>Email *</Label>
                <Input
                  id='email'
                  type='email'
                  placeholder='admin@example.com'
                  value={newAdminEmail}
                  onChange={e => setNewAdminEmail(e.target.value)}
                />
              </div>
              <div className='space-y-2'>
                <Label htmlFor='name'>Name</Label>
                <Input
                  id='name'
                  type='text'
                  placeholder='John Doe'
                  value={newAdminName}
                  onChange={e => setNewAdminName(e.target.value)}
                />
              </div>
              <div className='space-y-2'>
                <Label htmlFor='role'>Role *</Label>
                <Select
                  value={newAdminRole}
                  onValueChange={value => setNewAdminRole(value as any)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='admin'>Admin</SelectItem>
                    <SelectItem value='moderator'>Moderator</SelectItem>
                    <SelectItem value='curator'>Curator</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className='flex justify-end gap-2'>
              <Button variant='outline' onClick={() => setShowAddForm(false)}>
                Cancel
              </Button>
              <Button onClick={handleAddAdmin}>Add Admin</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Filters</CardTitle>
          <CardDescription>
            Filter admin list by various criteria
          </CardDescription>
        </CardHeader>
        <CardContent className='flex flex-col sm:flex-row gap-4'>
          <div className='flex-1'>
            <Label>Search</Label>
            <div className='relative'>
              <Search className='absolute left-2 top-2.5 h-4 w-4 text-muted-foreground' />
              <Input
                placeholder='Search by email, name, or role...'
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className='pl-8'
              />
            </div>
          </div>
          <div>
            <Label>Role</Label>
            <select
              value={roleFilter}
              onChange={e => setRoleFilter(e.target.value)}
              className='w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50'
            >
              <option value='all'>All Roles</option>
              <option value='admin'>Admin</option>
              <option value='moderator'>Moderator</option>
              <option value='curator'>Curator</option>
            </select>
          </div>
          <div>
            <Label>Status</Label>
            <select
              value={activeFilter}
              onChange={e => setActiveFilter(e.target.value)}
              className='w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50'
            >
              <option value='all'>All Status</option>
              <option value='true'>Active</option>
              <option value='false'>Inactive</option>
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Admin Table */}
      <Card>
        <CardHeader>
          <CardTitle>Admin Users ({filteredAdmins.length})</CardTitle>
          <CardDescription>
            List of all administrators in the system
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className='flex items-center justify-center py-8'>
              <div className='animate-spin rounded-full h-8 w-8 border-b-2 border-primary'></div>
            </div>
          ) : filteredAdmins.length === 0 ? (
            <div className='text-center py-8 text-muted-foreground'>
              <p>No admins found with current filters</p>
            </div>
          ) : (
            <div className='rounded-md border overflow-hidden'>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Email</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredAdmins.map(admin => (
                    <TableRow key={admin.email}>
                      <TableCell className='font-medium'>
                        {admin.email}
                      </TableCell>
                      <TableCell>{admin.name || '-'}</TableCell>
                      <TableCell>
                        <Badge className={getRoleColor(admin.role)}>
                          {admin.role.charAt(0).toUpperCase() +
                            admin.role.slice(1)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className='flex items-center gap-2'>
                          {admin.isActive ? (
                            <>
                              <CheckCircle className='w-4 h-4 text-green-500' />
                              <span>Active</span>
                            </>
                          ) : (
                            <>
                              <XCircle className='w-4 h-4 text-red-500' />
                              <span>Inactive</span>
                            </>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        {new Date(admin.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <div className='flex gap-2'>
                          <Button
                            variant='outline'
                            size='sm'
                            onClick={() =>
                              handleToggleActive(admin.email, admin.isActive)
                            }
                          >
                            {admin.isActive ? 'Deactivate' : 'Activate'}
                          </Button>
                          <Button
                            variant='outline'
                            size='sm'
                            onClick={() => handleDeleteAdmin(admin.email)}
                          >
                            <Trash2 className='w-4 h-4' />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
