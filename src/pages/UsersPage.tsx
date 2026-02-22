import { useEffect, useState } from 'react';
import { User, Role } from '@/types/index';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import {
  Plus,
  Loader2,
  Search,
  UserCog,
  ChevronLeft,
  ChevronRight,
  Target,
} from 'lucide-react';
import api from '@/services/api';
import { getErrorMessage } from '@/lib/errorHandler';

const SCOPE_TYPES = ['GLOBAL', 'CITY', 'FRANCHISE', 'STORE','USER'] as const;

// Skeleton for table rows
function TableRowSkeleton() {
  return (
    <TableRow>
      <TableCell>
        <div className="flex items-center gap-3">
          <Skeleton className="h-9 w-9 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-3 w-48" />
          </div>
        </div>
      </TableCell>
      <TableCell>
        <Skeleton className="h-6 w-20 rounded-full" />
      </TableCell>
      <TableCell>
        <Skeleton className="h-6 w-16 rounded-full" />
      </TableCell>
      <TableCell>
        <Skeleton className="h-6 w-12" />
      </TableCell>
      <TableCell className="text-right">
        <div className="flex justify-end gap-2">
          <Skeleton className="h-8 w-16" />
          <Skeleton className="h-8 w-20" />
          <Skeleton className="h-8 w-20" />
        </div>
      </TableCell>
    </TableRow>
  );
}

export default function UsersPage() {
  const [isStaff, setIsStaff] = useState(false);
  const [staffForm, setStaffForm] = useState({
    roleCode: '',
    scopeType: 'GLOBAL',
    scopeId: '',
  });

  const [users, setUsers] = useState<User[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, limit: 10, totalPages: 1 });
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const { toast } = useToast();

  // Create user dialog
  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({
    email: '',
    password: '',
    fullName: '',
    phone: '',
  });
  const [isCreating, setIsCreating] = useState(false);

  // Assign role dialog
  const [roleDialogOpen, setRoleDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [selectedRole, setSelectedRole] = useState('');
  const [isAssigningRole, setIsAssigningRole] = useState(false);

  const [viewUserOpen, setViewUserOpen] = useState(false);

  // Assign scope dialog
  const [scopeDialogOpen, setScopeDialogOpen] = useState(false);
  const [selectedScopeType, setSelectedScopeType] = useState<string>('GLOBAL');
  const [selectedScopeId, setSelectedScopeId] = useState('');
  const [isAssigningScope, setIsAssigningScope] = useState(false);

  const PAGE_SIZES = [10, 20, 30, 40, 50, 100];
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const fetchUsers = async () => {
    try {
      setIsLoading(true);
      const res = await api.get('/users', {
        params: {
          page,
          limit,
          search: search || undefined,
        },
      });

      setUsers(res.data.data.items);
      setMeta(res.data.data.pagination);
    } catch (err) {
      toast({
        title: 'Failed to load users',
        description: getErrorMessage(err),
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const fetchRoles = async () => {
    try {
      const res = await api.get('/roles');
      setRoles(res.data.data.items);
    } catch (err) {
      console.error('Failed to load roles:', err);
      toast({
        title: 'Failed to load roles',
        description: getErrorMessage(err),
        variant: 'destructive',
      });
    }
  };

  useEffect(() => {
    setPage(1);
  }, [limit]);

  useEffect(() => {
    fetchUsers();
    fetchRoles();
  }, [page, search, limit]);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsCreating(true);

    try {
      await api.post('/users', createForm);
      toast({
        title: 'Success',
        description: 'User created successfully',
      });
      setCreateOpen(false);
      setCreateForm({
        email: '',
        password: '',
        fullName: '',
        phone: '',
      });
      fetchUsers();
    } catch (err) {
      toast({
        title: 'Failed to create user',
        description: getErrorMessage(err),
        variant: 'destructive',
      });
    } finally {
      setIsCreating(false);
    }
  };

  const handleCreateStaffUser = async (payload: {
    email: string;
    phone?: string;
    fullName: string;
    password: string;
    roleCode: string;
    scopeType: string;
    scopeId?: string;
  }) => {
    setIsCreating(true);
    try {
      await api.post('/users/staff', {
        ...payload,
        scopeId: payload.scopeType === 'GLOBAL' ? null : payload.scopeId,
      });

      toast({
        title: 'Success',
        description: 'Staff user created successfully',
      });
      setCreateOpen(false);
      setCreateForm({
        email: '',
        password: '',
        fullName: '',
        phone: '',
      });
      setStaffForm({
        roleCode: '',
        scopeType: 'GLOBAL',
        scopeId: '',
      });
      setIsStaff(false);
      fetchUsers();
    } catch (err) {
      toast({
        title: 'Failed to create staff user',
        description: getErrorMessage(err),
        variant: 'destructive',
      });
    } finally {
      setIsCreating(false);
    }
  };

  const handleStatusToggle = async (user: User) => {
    try {
      await api.patch(`/users/${user.id}/status`, {
        isActive: !user.isActive,
      });

      toast({
        title: 'Success',
        description: `User ${user.isActive ? 'deactivated' : 'activated'} successfully`,
      });

      fetchUsers();
    } catch (err) {
      toast({
        title: 'Failed to update user status',
        description: getErrorMessage(err),
        variant: 'destructive',
      });
    }
  };

  const handleAssignRole = async () => {
    if (!selectedUser || !selectedRole) return;
    setIsAssigningRole(true);

    try {
      await api.post(`/users/${selectedUser.id}/role`, {
        roleCode: selectedRole,
      });

      toast({
        title: 'Success',
        description: 'Role assigned successfully',
      });
      setRoleDialogOpen(false);
      setSelectedRole('');
      setSelectedUser(null);
      fetchUsers();
    } catch (err) {
      toast({
        title: 'Failed to assign role',
        description: getErrorMessage(err),
        variant: 'destructive',
      });
    } finally {
      setIsAssigningRole(false);
    }
  };

  const handleAssignScope = async () => {
    if (!selectedUser) return;
    setIsAssigningScope(true);

    try {
      await api.post(`/users/${selectedUser.id}/scope`, {
        scopeType: selectedScopeType,
        scopeId: selectedScopeType === 'GLOBAL' ? null : selectedScopeId,
      });

      toast({
        title: 'Success',
        description: 'Scope assigned successfully',
      });
      setScopeDialogOpen(false);
      setSelectedScopeType('GLOBAL');
      setSelectedScopeId('');
      setSelectedUser(null);
      fetchUsers();
    } catch (err) {
      toast({
        title: 'Failed to assign scope',
        description: getErrorMessage(err),
        variant: 'destructive',
      });
    } finally {
      setIsAssigningScope(false);
    }
  };

  const getUserScope = async (userId: string) => {
    try {
      const res = await api.get(`/users/${userId}/scope`);
      return res.data.data;
    } catch (err: any) {
      if (err.response?.status === 404) {
        return null;
      }

      toast({
        title: 'Failed to fetch user scope',
        description: getErrorMessage(err),
        variant: 'destructive',
      });
      return null;
    }
  };

  const handleRemoveScope = async (userId: string) => {
    try {
      await api.delete(`/users/${userId}/scope`);
      toast({
        title: 'Success',
        description: 'Scope removed successfully',
      });
      setScopeDialogOpen(false);
      setSelectedScopeType('GLOBAL');
      setSelectedScopeId('');
      setSelectedUser(null);
      fetchUsers();
    } catch (err) {
      toast({
        title: 'Failed to remove scope',
        description: getErrorMessage(err),
        variant: 'destructive',
      });
    }
  };

  // Helper function to get role code from role name
  const getRoleCodeFromName = (roleName: string | null): string => {
    if (!roleName) return '';
    const role = roles.find(r => r.name === roleName);
    return role?.code || '';
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Users</h1>
          <p className="text-muted-foreground">Manage system users and their access</p>
        </div>
        <Button
          onClick={() => {
            setCreateOpen(true);
            setCreateForm({
              email: '',
              password: '',
              fullName: '',
              phone: '',
            });
            setStaffForm({
              roleCode: '',
              scopeType: 'GLOBAL',
              scopeId: '',
            });
            setIsStaff(false);
          }}
        >
          <Plus className="mr-2 h-4 w-4" />
          Create User
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <CardTitle className="text-lg">All Users</CardTitle>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search users..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Scope</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <>
                    <TableRowSkeleton />
                    <TableRowSkeleton />
                    <TableRowSkeleton />
                    <TableRowSkeleton />
                    <TableRowSkeleton />
                  </>
                ) : users.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center">
                      No users found
                    </TableCell>
                  </TableRow>
                ) : (
                  users.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                            {user.fullName
                              ?.split(' ')
                              .map((n) => n[0])
                              .join('')
                              .toUpperCase()
                              .slice(0, 2) || 'U'}
                          </div>
                          <div>
                            <p className="font-medium">{user.fullName}</p>
                            <p className="text-sm text-muted-foreground">
                              {user.email}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        {user.role ? (
                          <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium">
                            {user.role}
                          </span>
                        ) : (
                          <span className="text-sm text-muted-foreground">
                            Not assigned
                          </span>
                        )}
                      </TableCell>
                      <TableCell>
                        {user.scopeType ? (
                          <span className="rounded-full bg-accent px-2.5 py-0.5 text-xs font-medium">
                            {user.scopeType}
                          </span>
                        ) : (
                          <span className="text-sm text-muted-foreground">
                            Not assigned
                          </span>
                        )}
                      </TableCell>
                      <TableCell>
                        <Switch
                          checked={user.isActive}
                          onCheckedChange={() => handleStatusToggle(user)}
                        />
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={async () => {
                              try {
                                const res = await api.get(`/users/${user.id}`);
                                setSelectedUser(res.data.data);
                                setViewUserOpen(true);
                              } catch (err) {
                                toast({
                                  title: 'Failed to load user details',
                                  description: getErrorMessage(err),
                                  variant: 'destructive',
                                });
                              }
                            }}
                          >
                            View
                          </Button>

                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setSelectedUser(user);
                              // FIX: Set the current role code if user has a role
                              setSelectedRole(getRoleCodeFromName(user.role));
                              setRoleDialogOpen(true);
                            }}
                          >
                            <UserCog className="mr-1 h-3.5 w-3.5" />
                            Role
                          </Button>

                          <Button
                            variant="outline"
                            size="sm"
                            onClick={async () => {
                              setSelectedUser(user);
                              setScopeDialogOpen(true);

                              const scope = await getUserScope(user.id);
                              if (scope) {
                                setSelectedScopeType(scope.scopeType);
                                setSelectedScopeId(scope.scopeId ?? '');
                              } else {
                                setSelectedScopeType('GLOBAL');
                                setSelectedScopeId('');
                              }
                            }}
                          >
                            <Target className="mr-1 h-3.5 w-3.5" />
                            Scope
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          {!isLoading && (
            <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-muted-foreground">
                Showing {users.length} of {meta.total} users
              </p>

              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">Rows:</span>
                  <Select
                    value={String(limit)}
                    onValueChange={(v) => setLimit(Number(v))}
                  >
                    <SelectTrigger className="h-8 w-[90px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PAGE_SIZES.map((size) => (
                        <SelectItem key={size} value={String(size)}>
                          {size}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={meta.page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>

                  <span className="text-sm">
                    Page {meta.page} of {meta.totalPages}
                  </span>

                  <Button
                    variant="outline"
                    size="sm"
                    disabled={meta.page >= meta.totalPages}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create User Dialog - UNCHANGED */}
      <Dialog
        open={createOpen}
        onOpenChange={(open) => {
          setCreateOpen(open);
          if (!open) {
            setCreateForm({
              email: '',
              password: '',
              fullName: '',
              phone: '',
            });
            setStaffForm({
              roleCode: '',
              scopeType: 'GLOBAL',
              scopeId: '',
            });
            setIsStaff(false);
          }
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create New User</DialogTitle>
            <DialogDescription>
              Add a new user to the system. Enable staff mode to assign role and scope.
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={(e) => {
              e.preventDefault();

              if (isStaff) {
                if (!staffForm.roleCode) {
                  toast({
                    title: 'Validation Error',
                    description: 'Role is required for staff user',
                    variant: 'destructive',
                  });
                  return;
                }

                if (!staffForm.scopeType) {
                  toast({
                    title: 'Validation Error',
                    description: 'Scope type is required',
                    variant: 'destructive',
                  });
                  return;
                }

                if (staffForm.scopeType !== 'GLOBAL' && !staffForm.scopeId) {
                  toast({
                    title: 'Validation Error',
                    description: 'Scope ID is required for non-global scope',
                    variant: 'destructive',
                  });
                  return;
                }

                handleCreateStaffUser({
                  ...createForm,
                  ...staffForm,
                });
              } else {
                handleCreateUser(e);
              }
            }}
            className="space-y-4"
          >
            <div className="space-y-2">
              <Label htmlFor="fullName">Full Name</Label>
              <Input
                id="fullName"
                placeholder="John Doe"
                value={createForm.fullName}
                onChange={(e) =>
                  setCreateForm({ ...createForm, fullName: e.target.value })
                }
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="john@example.com"
                value={createForm.email}
                onChange={(e) =>
                  setCreateForm({ ...createForm, email: e.target.value })
                }
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone (optional)</Label>
              <Input
                id="phone"
                placeholder="+1234567890"
                value={createForm.phone}
                onChange={(e) =>
                  setCreateForm({ ...createForm, phone: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={createForm.password}
                onChange={(e) =>
                  setCreateForm({ ...createForm, password: e.target.value })
                }
                required
              />
            </div>
            <div className="flex items-center gap-2 py-2">
              <Switch
                id="staff-mode"
                checked={isStaff}
                onCheckedChange={setIsStaff}
              />
              <Label htmlFor="staff-mode" className="cursor-pointer">
                Create as Staff User (with role and scope)
              </Label>
            </div>

            {isStaff && (
              <div className="space-y-4 border-t pt-4">
                <div className="space-y-2">
                  <Label htmlFor="role-select">Role *</Label>
                  <Select
                    value={staffForm.roleCode}
                    onValueChange={(v) =>
                      setStaffForm({ ...staffForm, roleCode: v })
                    }
                  >
                    <SelectTrigger id="role-select" className="w-full">
                      <SelectValue placeholder="Select a role" />
                    </SelectTrigger>
                    <SelectContent className="max-h-[200px]">
                      {roles.length === 0 ? (
                        <div className="p-2 text-sm text-muted-foreground">
                          No roles available
                        </div>
                      ) : (
                        roles.map((role) => (
                          <SelectItem
                            key={role.id}
                            value={role.code}
                            className="cursor-pointer"
                          >
                            {role.name}
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="scope-type-select">Scope Type *</Label>
                  <Select
                    value={staffForm.scopeType}
                    onValueChange={(v) => {
                      setStaffForm({ ...staffForm, scopeType: v, scopeId: '' });
                    }}
                  >
                    <SelectTrigger id="scope-type-select" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="max-h-[200px]">
                      {SCOPE_TYPES.map((t) => (
                        <SelectItem key={t} value={t} className="cursor-pointer">
                          {t}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {staffForm.scopeType !== 'GLOBAL' && (
                  <div className="space-y-2">
                    <Label htmlFor="scope-id">Scope ID *</Label>
                    <Input
                      id="scope-id"
                      placeholder="Enter scope ID (e.g., city or store UUID)"
                      value={staffForm.scopeId}
                      onChange={(e) =>
                        setStaffForm({ ...staffForm, scopeId: e.target.value })
                      }
                    />
                  </div>
                )}
              </div>
            )}

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setCreateOpen(false)}
                disabled={isCreating}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isCreating}>
                {isCreating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Create User
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Assign Role Dialog - FIXED */}
      <Dialog
        open={roleDialogOpen}
        onOpenChange={(open) => {
          setRoleDialogOpen(open);
          if (!open) {
            setSelectedRole('');
            setSelectedUser(null);
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign Role</DialogTitle>
            <DialogDescription>
              Select a role to assign to {selectedUser?.fullName}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {selectedUser?.role && (
              <div className="rounded-md bg-muted p-3 text-sm">
                <p className="font-medium">Current Role:</p>
                <p className="text-muted-foreground">{selectedUser.role}</p>
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="assign-role-select">Role</Label>
              <Select value={selectedRole} onValueChange={setSelectedRole}>
                <SelectTrigger id="assign-role-select" className="w-full">
                  <SelectValue placeholder="Select a role" />
                </SelectTrigger>
                <SelectContent className="max-h-[200px]">
                  {roles.length === 0 ? (
                    <div className="p-2 text-sm text-muted-foreground">
                      No roles available
                    </div>
                  ) : (
                    roles.map((role) => (
                      <SelectItem
                        key={role.id}
                        value={role.code}
                        className="cursor-pointer"
                      >
                        {role.name}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setRoleDialogOpen(false)}
              disabled={isAssigningRole}
            >
              Cancel
            </Button>
            <Button
              onClick={handleAssignRole}
              disabled={!selectedRole || isAssigningRole}
            >
              {isAssigningRole && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Assign Role
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Assign Scope Dialog - UNCHANGED */}
      <Dialog
        open={scopeDialogOpen}
        onOpenChange={(open) => {
          setScopeDialogOpen(open);
          if (!open) {
            setSelectedScopeType('GLOBAL');
            setSelectedScopeId('');
            setSelectedUser(null);
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign Scope</DialogTitle>
            <DialogDescription>
              Set the access scope for {selectedUser?.fullName}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="assign-scope-type">Scope Type</Label>
              <Select
                value={selectedScopeType}
                onValueChange={(v) => {
                  setSelectedScopeType(v);
                  if (v === 'GLOBAL') {
                    setSelectedScopeId('');
                  }
                }}
              >
                <SelectTrigger id="assign-scope-type" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="max-h-[200px]">
                  {SCOPE_TYPES.map((type) => (
                    <SelectItem key={type} value={type} className="cursor-pointer">
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {selectedScopeType !== 'GLOBAL' && (
              <div className="space-y-2">
                <Label htmlFor="scope-id-input">Scope ID</Label>
                <Input
                  id="scope-id-input"
                  placeholder="Enter scope ID (e.g., city or store UUID)"
                  value={selectedScopeId}
                  onChange={(e) => setSelectedScopeId(e.target.value)}
                />
              </div>
            )}

            {selectedUser?.scopeType && (
              <div className="rounded-md bg-muted p-3 text-sm">
                <p className="font-medium">Current Scope:</p>
                <p className="text-muted-foreground">{selectedUser.scopeType}</p>
              </div>
            )}
          </div>
          <DialogFooter className="flex-col gap-2 sm:flex-row">
            {selectedUser?.scopeType && (
              <Button
                variant="destructive"
                onClick={() => handleRemoveScope(selectedUser.id)}
                disabled={isAssigningScope}
                className="w-full sm:w-auto"
              >
                Remove Scope
              </Button>
            )}

            <div className="flex gap-2 w-full sm:w-auto">
              <Button
                variant="outline"
                onClick={() => setScopeDialogOpen(false)}
                disabled={isAssigningScope}
                className="flex-1 sm:flex-none"
              >
                Cancel
              </Button>
              <Button
                onClick={handleAssignScope}
                disabled={
                  isAssigningScope ||
                  (selectedScopeType !== 'GLOBAL' && !selectedScopeId)
                }
                className="flex-1 sm:flex-none"
              >
                {isAssigningScope && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Assign Scope
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View User Dialog - UNCHANGED */}
      <Dialog open={viewUserOpen} onOpenChange={setViewUserOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>User Details</DialogTitle>
          </DialogHeader>

          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-2 text-sm">
              <span className="font-medium">Name:</span>
              <span className="col-span-2">{selectedUser?.fullName}</span>
            </div>
            <div className="grid grid-cols-3 gap-2 text-sm">
              <span className="font-medium">Email:</span>
              <span className="col-span-2">{selectedUser?.email}</span>
            </div>
            <div className="grid grid-cols-3 gap-2 text-sm">
              <span className="font-medium">Phone:</span>
              <span className="col-span-2">{selectedUser?.phone || '—'}</span>
            </div>
            <div className="grid grid-cols-3 gap-2 text-sm">
              <span className="font-medium">Role:</span>
              <span className="col-span-2">
                {selectedUser?.role || 'Not assigned'}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2 text-sm">
              <span className="font-medium">Scope:</span>
              <span className="col-span-2">
                {selectedUser?.scopeType || 'Not assigned'}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2 text-sm">
              <span className="font-medium">Status:</span>
              <span className="col-span-2">
                <span
                  className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                    selectedUser?.isActive
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800'
                  }`}
                >
                  {selectedUser?.isActive ? 'Active' : 'Inactive'}
                </span>
              </span>
            </div>
          </div>

          <DialogFooter>
            <Button onClick={() => setViewUserOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}