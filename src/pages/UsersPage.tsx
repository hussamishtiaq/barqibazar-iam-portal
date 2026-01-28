import { useEffect, useState } from 'react';
import { User, Role } from '@/types/index';
import { Button } from '@/components/ui/button';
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

const SCOPE_TYPES = ['GLOBAL', 'CITY', 'FRANCHISE', 'STORE'] as const;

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

  const fetchUsers = async () => {
    try {
      setIsLoading(true);
      const res = await api.get('/users');
      setUsers(res.data.data.items);
      setMeta(res.data.data.pagination);
    } catch (err) {
      toast({
        title: 'Failed to load users',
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
    } catch {
      toast({
        title: 'Failed to load roles',
        variant: 'destructive',
      });
    }
  };

  useEffect(() => {
    fetchUsers();
    fetchRoles();
  }, []);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsCreating(true);

    try {
      await api.post('/users', createForm);
      toast({ title: 'User created successfully' });
      setCreateOpen(false);
      fetchUsers();
    } catch (err: any) {
      toast({
        title: 'Failed to create user',
        description: err.response?.data?.message || 'Something went wrong',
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
    try {
      await api.post('/users/staff', {
        ...payload,
        scopeId:
          payload.scopeType === 'GLOBAL'
            ? null
            : payload.scopeId,
      });

      toast({ title: 'Staff user created successfully' });
      fetchUsers();
    } catch (err: any) {
      toast({
        title: 'Failed to create staff user',
        description: err.response?.data?.message || 'Something went wrong',
        variant: 'destructive',
      });
    }
  };


  const handleStatusToggle = async (user: User) => {
    try {
      await api.patch(`/users/${user.id}/status`, {
        isActive: !user.isActive,
      });

      toast({
        title: `User ${user.isActive ? 'deactivated' : 'activated'}`,
      });

      fetchUsers();
    } catch {
      toast({
        title: 'Failed to update status',
        variant: 'destructive',
      });
    }
  };


  const handleAssignRole = async () => {
    if (!selectedUser) return;
    setIsAssigningRole(true);

    try {
      await api.post(`/users/${selectedUser.id}/role`, {
        roleCode: selectedRole,
      });

      toast({ title: 'Role assigned successfully' });
      setRoleDialogOpen(false);
      fetchUsers();
    } catch {
      toast({
        title: 'Failed to assign role',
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

      toast({ title: 'Scope assigned successfully' });
      setScopeDialogOpen(false);
      fetchUsers();
    } catch {
      toast({
        title: 'Failed to assign scope',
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
        return null; // no scope assigned → normal case
      }

      toast({
        title: 'Error fetching scope',
        variant: 'destructive',
      });
      return null;
    }
  };


  const handleRemoveScope = async (userId: string) => {
    try {
      await api.delete(`/users/${userId}/scope`);
      toast({ title: 'Scope unassigned successfully' });
      fetchUsers();
    } catch {
      toast({
        title: 'Failed to remove scope',
        variant: 'destructive',
      });
    }
  };

  const filteredUsers = users.filter(
    (u) =>
      u.fullName.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Users</h1>
          <p className="text-muted-foreground">Manage system users and their access</p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>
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
          {isLoading ? (
            <div className="flex h-64 items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <>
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
                    {filteredUsers.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="h-24 text-center">
                          No users found
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredUsers.map((user) => (
                        <TableRow key={user.id}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                                {user.fullName
                                  .split(' ')
                                  .map((n) => n[0])
                                  .join('')
                                  .toUpperCase()
                                  .slice(0, 2)}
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
                              {/* VIEW USER */}
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={async () => {
                                  const res = await api.get(`/users/${user.id}`);
                                  setSelectedUser(res.data.data);
                                  setViewUserOpen(true);
                                }}
                              >
                                View
                              </Button>

                              {/* ROLE */}
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  setSelectedUser(user);
                                  setSelectedRole(''); // reset
                                  setRoleDialogOpen(true);
                                }}
                              >
                                <UserCog className="mr-1 h-3.5 w-3.5" />
                                Role
                              </Button>

                              {/* SCOPE */}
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

              {/* Pagination */}
              <div className="mt-4 flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  Showing {filteredUsers.length} of {meta.total} users
                </p>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" disabled>
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <span className="text-sm">Page 1 of 1</span>
                  <Button variant="outline" size="sm" disabled>
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Create User Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New User</DialogTitle>
            <DialogDescription>
              Add a new user to the system. They will receive staff access.
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!staffForm.roleCode) {
                toast({
                  title: 'Role is required for staff user',
                  variant: 'destructive',
                });
                return;
              }

              if (!staffForm.scopeType) {
                toast({
                  title: 'Scope type is required',
                  variant: 'destructive',
                });
                return;
              }

              if (
                staffForm.scopeType !== 'GLOBAL' &&
                !staffForm.scopeId
              ) {
                toast({
                  title: 'Scope ID is required for non-global scope',
                  variant: 'destructive',
                });
                return;
              }

              if (isStaff) {
                handleCreateStaffUser({
                  ...createForm,
                  ...staffForm,
                });
              } else {
                handleCreateUser(e);
              }

              setCreateOpen(false);
              setIsStaff(false);
            }}
          >

            <div className="space-y-2">
              <Label htmlFor="fullName">Full Name</Label>
              <Input
                id="fullName"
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
                value={createForm.password}
                onChange={(e) =>
                  setCreateForm({ ...createForm, password: e.target.value })
                }
                required
              />
            </div>
            <div className="flex items-center gap-2">
              <Switch checked={isStaff} onCheckedChange={setIsStaff} />
              <Label>Create as Staff User</Label>
            </div>

            {isStaff && (
              <>
                <div className="space-y-2">
                  <Label>Role</Label>
                  <Select
                    value={staffForm.roleCode}
                    onValueChange={(v) =>
                      setStaffForm({ ...staffForm, roleCode: v.toUpperCase() })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select role" />
                    </SelectTrigger>
                    <SelectContent>
                      {roles.map((role) => (
                        <SelectItem
                          key={role.id}
                          value={role.name.toUpperCase()}
                        >
                          {role.name}
                        </SelectItem>


                      ))}
                    </SelectContent>
                  </Select>

                </div>

                <div className="space-y-2">
                  <Label>Scope Type</Label>
                  <Select
                    value={staffForm.scopeType}
                    onValueChange={(v) => setStaffForm({ ...staffForm, scopeType: v })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {SCOPE_TYPES.map((t) => (
                        <SelectItem key={t} value={t}>{t}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {staffForm.scopeType !== 'GLOBAL' && (
                  <div className="space-y-2">
                    <Label>Scope ID</Label>
                    <Input
                      value={staffForm.scopeId}
                      onChange={(e) =>
                        setStaffForm({ ...staffForm, scopeId: e.target.value })
                      }
                    />
                  </div>
                )}
              </>
            )}

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>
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

      {/* Assign Role Dialog */}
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
            <div className="space-y-2">
              <Label>Role</Label>
              <Select
                value={selectedRole}
                onValueChange={(v) => setSelectedRole(v.toUpperCase())}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a role" />
                </SelectTrigger>
                <SelectContent>
                  {roles.map((role) => (
                    <SelectItem
                      key={role.id}
                      value={role.name.toUpperCase()}
                    >
                      {role.name}
                    </SelectItem>

                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRoleDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAssignRole} disabled={!selectedRole || isAssigningRole}>
              {isAssigningRole && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Assign Role
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Assign Scope Dialog */}
      <Dialog open={scopeDialogOpen} onOpenChange={setScopeDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign Scope</DialogTitle>
            <DialogDescription>
              Set the access scope for {selectedUser?.fullName}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Scope Type</Label>
              <Select value={selectedScopeType} onValueChange={setSelectedScopeType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SCOPE_TYPES.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {selectedScopeType !== 'GLOBAL' && (
              <div className="space-y-2">
                <Label>Scope ID</Label>
                <Input
                  placeholder="Enter scope ID (e.g., city or store UUID)"
                  value={selectedScopeId}
                  onChange={(e) => setSelectedScopeId(e.target.value)}
                />

              </div>
            )}

            {selectedUser?.scopeType && (
              <div className="text-sm text-muted-foreground">
                Current scope: {selectedUser.scopeType}
              </div>
            )}

          </div>
          <DialogFooter>
            {selectedUser?.scopeType && (
              <Button
                variant="destructive"
                onClick={() => {
                  handleRemoveScope(selectedUser.id);
                  setScopeDialogOpen(false);
                }}
              >
                Remove Scope
              </Button>
            )}

            <Button variant="outline" onClick={() => setScopeDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAssignScope} disabled={isAssigningScope}>
              {isAssigningScope && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Assign Scope
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {/*  */}
      <Dialog open={viewUserOpen} onOpenChange={setViewUserOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>User Details</DialogTitle>
          </DialogHeader>

          <div className="space-y-2 text-sm">
            <p><b>Name:</b> {selectedUser?.fullName}</p>
            <p><b>Email:</b> {selectedUser?.email}</p>
            <p><b>Phone:</b> {selectedUser?.phone ?? '—'}</p>
            <p><b>Role:</b> {selectedUser?.role ?? 'Not assigned'}</p>
            <p><b>Scope:</b> {selectedUser?.scopeType ?? 'Not assigned'}</p>
            <p><b>Status:</b> {selectedUser?.isActive ? 'Active' : 'Inactive'}</p>
          </div>
        </DialogContent>
      </Dialog>

    </div>
  );
}
