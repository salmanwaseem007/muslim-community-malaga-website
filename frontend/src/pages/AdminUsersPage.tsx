import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { useGetAllUsers, usePromoteUserToAdmin, useDemoteUserFromAdmin, useAddUserManually } from '../hooks/useQueries';
import { Principal } from '@icp-sdk/core/principal';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { ArrowLeft, Loader2, Plus } from 'lucide-react';
import { toast } from 'sonner';

export default function AdminUsersPage() {
  const { data: users = [], isLoading } = useGetAllUsers();
  const promoteUser = usePromoteUserToAdmin();
  const demoteUser = useDemoteUserFromAdmin();
  const addUser = useAddUserManually();

  const [newUserPrincipal, setNewUserPrincipal] = useState('');

  const handlePromote = async (principalId: Principal) => {
    try {
      await promoteUser.mutateAsync(principalId);
      toast.success('User promoted to admin');
    } catch (error) {
      toast.error('Failed to promote user');
      console.error('Promote error:', error);
    }
  };

  const handleDemote = async (principalId: Principal) => {
    try {
      await demoteUser.mutateAsync(principalId);
      toast.success('User demoted from admin');
    } catch (error) {
      toast.error('Failed to demote user');
      console.error('Demote error:', error);
    }
  };

  const handleAddUser = async () => {
    if (!newUserPrincipal.trim()) {
      toast.error('Please enter a principal ID');
      return;
    }

    try {
      const principal = Principal.fromText(newUserPrincipal.trim());
      await addUser.mutateAsync({
        user: principal,
      });
      toast.success('Admin user added successfully');
      setNewUserPrincipal('');
    } catch (error) {
      toast.error('Failed to add user. Please check the principal ID.');
      console.error('Add user error:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <>
      <Link to="/admin">
        <Button variant="ghost" size="sm" className="mb-4">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Dashboard
        </Button>
      </Link>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Add Admin User Manually</CardTitle>
          <CardDescription>Add a user by their principal ID</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <Input
              id="principalId"
              value={newUserPrincipal}
              onChange={(e) => setNewUserPrincipal(e.target.value)}
              placeholder="Principal ID"
              className="flex-1"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !addUser.isPending) {
                  handleAddUser();
                }
              }}
              aria-label="Principal ID"
            />
            <Button
              onClick={handleAddUser}
              disabled={addUser.isPending}
              size="icon"
              className="hidden sm:flex sm:h-10 sm:w-10 sm:shrink-0"
              aria-label="Add admin user"
            >
              {addUser.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Plus className="h-4 w-4" />
              )}
            </Button>
            <Button
              onClick={handleAddUser}
              disabled={addUser.isPending}
              className="w-full sm:hidden"
              aria-label="Add admin user"
            >
              {addUser.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Adding...
                </>
              ) : (
                <>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Admin User
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>User Management</CardTitle>
          <CardDescription>Manage user roles and permissions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {users.map((user) => (
              <div key={user.principal.toString()} className="flex items-center justify-between rounded-lg border p-4">
                <div className="flex-1">
                  <p className="font-medium">{user.principal.toString()}</p>
                  <p className="text-sm text-muted-foreground">Status: {user.status}</p>
                </div>
                <div className="flex gap-2">
                  {user.status === 'approved' && (
                    <>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handlePromote(user.principal)}
                        disabled={promoteUser.isPending}
                      >
                        Promote to Admin
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDemote(user.principal)}
                        disabled={demoteUser.isPending}
                      >
                        Demote
                      </Button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </>
  );
}
