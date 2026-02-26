import { useState } from 'react';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useGetCallerUserProfile, useSaveCallerUserProfile, useGetCallerUserRole } from '../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Loader2, User, Copy, Shield } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '../components/ui/badge';
import { useLanguage } from '../contexts/LanguageContext';

export default function ProfilePage() {
  const { identity } = useInternetIdentity();
  const { data: userProfile, isLoading: profileLoading } = useGetCallerUserProfile();
  const { data: userRole, isLoading: roleLoading } = useGetCallerUserRole();
  const saveProfile = useSaveCallerUserProfile();
  const { t } = useLanguage();

  const [name, setName] = useState(userProfile?.name || '');
  const [isEditing, setIsEditing] = useState(false);

  const isAuthenticated = !!identity;
  const isAdmin = userRole === 'admin';

  const handleCopyPrincipal = () => {
    if (identity) {
      const principalText = identity.getPrincipal().toString();
      navigator.clipboard.writeText(principalText);
      toast.success(t('profile.copied'));
    }
  };

  const handleSaveProfile = async () => {
    if (!name.trim()) {
      toast.error(t('profile.enterName'));
      return;
    }

    try {
      await saveProfile.mutateAsync({ name: name.trim() });
      toast.success(t('profile.savedSuccess'));
      setIsEditing(false);
    } catch (error) {
      toast.error(t('profile.savedError'));
      console.error('Profile save error:', error);
    }
  };

  const handleEditToggle = () => {
    if (isEditing) {
      setName(userProfile?.name || '');
    }
    setIsEditing(!isEditing);
  };

  if (!isAuthenticated) {
    return (
      <div className="container flex min-h-[70vh] items-center justify-center py-12">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
              <User className="h-8 w-8 text-primary" />
            </div>
            <CardTitle className="text-2xl">{t('profile.title')}</CardTitle>
            <CardDescription>
              {t('profile.loginRequired')}
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  if (profileLoading || roleLoading) {
    return (
      <div className="container flex min-h-[60vh] items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container py-12">
      <div className="mx-auto max-w-2xl space-y-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight">{t('profile.title')}</h1>
          <p className="mt-2 text-muted-foreground">
            {t('profile.subtitle')}
          </p>
        </div>

        {/* Principal ID Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              {t('profile.accountInfo')}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>{t('profile.principalId')}</Label>
              <div className="flex items-center gap-2">
                <code className="flex-1 rounded bg-muted px-3 py-2 text-xs font-mono break-all">
                  {identity?.getPrincipal().toString()}
                </code>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleCopyPrincipal}
                  title="Copy to clipboard"
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <Label>{t('profile.role')}</Label>
              <div>
                <Badge variant={isAdmin ? 'default' : 'secondary'}>
                  {isAdmin && <Shield className="mr-1 h-3 w-3" />}
                  {isAdmin ? t('profile.admin') : t('profile.user')}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Profile Information Card */}
        <Card>
          <CardHeader>
            <CardTitle>{t('profile.personalInfo')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">{t('profile.name')}</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={!isEditing}
                placeholder={t('profile.name')}
              />
            </div>

            <div className="flex gap-2">
              {!isEditing ? (
                <Button onClick={handleEditToggle} className="w-full">
                  {t('profile.edit')}
                </Button>
              ) : (
                <>
                  <Button
                    onClick={handleSaveProfile}
                    disabled={saveProfile.isPending}
                    className="flex-1"
                  >
                    {saveProfile.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        {t('profile.saving')}
                      </>
                    ) : (
                      t('profile.save')
                    )}
                  </Button>
                  <Button
                    onClick={handleEditToggle}
                    variant="outline"
                    disabled={saveProfile.isPending}
                    className="flex-1"
                  >
                    {t('profile.cancel')}
                  </Button>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
