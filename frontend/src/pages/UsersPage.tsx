import { useState, useEffect } from 'react';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import {
  useGetAllUsers,
  usePromoteUserToAdmin,
  useDemoteUserFromAdmin,
  useAddUserManually,
} from '../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Badge } from '../components/ui/badge';
import { Loader2, Users, Plus, Shield, UserMinus } from 'lucide-react';
import { toast } from 'sonner';
import { Principal } from '@icp-sdk/core/principal';

export default function UsersPage() {
  const { identity } = useInternetIdentity();
  const { data: users, isLoading: usersLoading } = useGetAllUsers();
  const promoteUser = usePromoteUserToAdmin();
  const demoteUser = useDemoteUserFromAdmin();
  const addUser = useAddUserManually();

  const [newUserPrincipal, setNewUserPrincipal] = useState('');
  const [primaryAdminPrincipal, setPrimaryAdminPrincipal] = useState<string | null>(null);

  const isAuthenticated = !!identity;

  // Track the first admin (primary admin) - the first user in the list with approved status
  useEffect(() => {
    if (users && users.length > 0 && !primaryAdminPrincipal) {
      // Find the first approved user - this is likely the primary admin
      const firstApprovedUser = users.find(u => u.status === 'approved');
      if (firstApprovedUser) {
        setPrimaryAdminPrincipal(firstApprovedUser.principal.toString());
      }
    }
  }, [users, primaryAdminPrincipal]);

  const handlePromoteUser = async (principalText: string) => {
    try {
      const principal = Principal.fromText(principalText);
      await promoteUser.mutateAsync(principal);
      toast.success('User promoted to admin successfully');
    } catch (error: any) {
      console.error('Promote user error:', error);
      toast.error('Failed to promote user');
    }
  };

  const handleDemoteUser = async (principalText: string) => {
    try {
      const principal = Principal.fromText(principalText);
      await demoteUser.mutateAsync(principal);
      toast.success('User demoted from admin successfully');
    } catch (error: any) {
      console.error('Demote user error:', error);
      toast.error('Failed to demote user');
    }
  };

  const handleAddUser = async () => {
    if (!newUserPrincipal.trim()) {
      toast.error('Please enter a principal ID');
      return;
    }

    try {
      const principal = Principal.fromText(newUserPrincipal.trim());
      await addUser.mutateAsync({ user: principal });
      toast.success('User added as admin successfully');
      setNewUserPrincipal('');
    } catch (error: any) {
      console.error('Add user error:', error);
      if (error.message.includes('Invalid principal') || error.message.includes('Checksum')) {
        toast.error('Invalid principal ID format');
      } else {
        toast.error('Failed to add user');
      }
    }
  };

  const getRoleBadgeVariant = (status: string) => {
    return status === 'approved' ? 'default' : 'secondary';
  };

  const isPrimaryAdmin = (userPrincipal: Principal): boolean => {
    if (!primaryAdminPrincipal) return false;
    return userPrincipal.toString() === primaryAdminPrincipal;
  };

  // Filter out the primary admin from the users list
  const filteredUsers = users?.filter(user => !isPrimaryAdmin(user.principal)) || [];

  if (!isAuthenticated) {
    return (
      <div className="container flex min-h-[70vh] items-center justify-center py-12">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
              <Users className="h-8 w-8 text-primary" />
            </div>
            <CardTitle className="text-2xl">User Management</CardTitle>
            <CardDescription>
              Please login to manage users
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  if (usersLoading) {
    return (
      <div className="container flex min-h-[60vh] items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">User Management</h1>
        <p className="mt-2 text-muted-foreground">
          Manage user roles and permissions for your application
        </p>
      </div>

      <div className="grid gap-6">
        {/* Add User Card */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <Plus className="h-5 w-5 text-primary" />
              </div>
              <div>
                <CardTitle>Add New Admin User</CardTitle>
                <CardDescription>
                  Add a user by their principal ID (will be assigned admin role)
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-[1fr_auto]">
              <div className="space-y-2">
                <Label htmlFor="principalId">Principal ID</Label>
                <Input
                  id="principalId"
                  placeholder="Enter principal ID"
                  value={newUserPrincipal}
                  onChange={(e) => setNewUserPrincipal(e.target.value)}
                />
              </div>

              <div className="flex items-end">
                <Button
                  onClick={handleAddUser}
                  disabled={addUser.isPending || !newUserPrincipal.trim()}
                >
                  {addUser.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Adding...
                    </>
                  ) : (
                    <>
                      <Plus className="mr-2 h-4 w-4" />
                      Add User
                    </>
                  )}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Users List Card */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <Users className="h-5 w-5 text-primary" />
              </div>
              <div>
                <CardTitle>All Users</CardTitle>
                <CardDescription>
                  {filteredUsers.length} user{filteredUsers.length === 1 ? '' : 's'} registered
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {filteredUsers.length === 0 ? (
              <div className="py-12 text-center text-muted-foreground">
                <Users className="mx-auto mb-4 h-12 w-12 opacity-50" />
                <p>No users registered yet</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Principal ID</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredUsers.map((user) => (
                      <TableRow key={user.principal.toString()}>
                        <TableCell className="font-mono text-sm">
                          {user.principal.toString()}
                        </TableCell>
                        <TableCell>
                          <Badge variant={getRoleBadgeVariant(user.status)}>
                            {user.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            {user.status === 'approved' && (
                              <>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handlePromoteUser(user.principal.toString())}
                                  disabled={promoteUser.isPending}
                                >
                                  <Shield className="mr-2 h-3 w-3" />
                                  Promote
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleDemoteUser(user.principal.toString())}
                                  disabled={demoteUser.isPending}
                                >
                                  <UserMinus className="mr-2 h-3 w-3" />
                                  Demote
                                </Button>
                              </>
                            )}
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
    </div>
  );
}
