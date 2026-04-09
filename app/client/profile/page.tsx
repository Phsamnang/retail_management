'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { ClientNavbar } from '@/components/client-navbar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useClientProfile, useUpdateProfile } from '@/hooks/use-client';
import { User as UserIcon, Mail, Phone, MapPin, Save } from 'lucide-react';

export default function ProfilePage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const { data: profile, isLoading } = useClientProfile();
  const updateProfile = useUpdateProfile();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({ name: '', phone: '', address: '' });

  useEffect(() => {
    if (profile) {
      setFormData({
        name: profile.name ?? '',
        phone: profile.phone ?? '',
        address: profile.address ?? '',
      });
    }
  }, [profile]);

  if (status === 'loading' || isLoading) {
    return (
      <>
        <ClientNavbar />
        <div className="min-h-screen bg-background flex items-center justify-center">
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </>
    );
  }

  if (!session) {
    router.push('/client/login');
    return null;
  }

  const handleSave = async () => {
    await updateProfile.mutateAsync(formData);
    setIsEditing(false);
  };

  const displayName = profile?.name ?? session.user?.name ?? '';
  const displayEmail = profile?.email ?? session.user?.email ?? '';

  return (
    <>
      <ClientNavbar />
      <div className="min-h-screen bg-background py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-12">
            <h1 className="text-4xl font-bold text-foreground mb-2">My Profile</h1>
            <p className="text-muted-foreground">Manage your account information</p>
          </div>

          <div className="bg-card border border-border rounded-lg p-8">
            <div className="flex items-center gap-6 mb-8 pb-8 border-b border-border">
              <div className="h-20 w-20 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-3xl font-bold">
                {displayName.charAt(0).toUpperCase()}
              </div>
              <div>
                <h2 className="text-2xl font-bold text-foreground">{displayName}</h2>
                <p className="text-muted-foreground">{displayEmail}</p>
              </div>
            </div>

            {!isEditing ? (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <UserIcon size={18} className="text-primary" />
                      <p className="text-sm text-muted-foreground">Full Name</p>
                    </div>
                    <p className="text-lg font-semibold text-foreground">{displayName}</p>
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Mail size={18} className="text-primary" />
                      <p className="text-sm text-muted-foreground">Email Address</p>
                    </div>
                    <p className="text-lg font-semibold text-foreground">{displayEmail}</p>
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Phone size={18} className="text-primary" />
                      <p className="text-sm text-muted-foreground">Phone Number</p>
                    </div>
                    <p className="text-lg font-semibold text-foreground">{profile?.phone || 'Not provided'}</p>
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <MapPin size={18} className="text-primary" />
                      <p className="text-sm text-muted-foreground">Address</p>
                    </div>
                    <p className="text-lg font-semibold text-foreground">{profile?.address || 'Not provided'}</p>
                  </div>
                </div>

                <Button
                  onClick={() => setIsEditing(true)}
                  className="bg-primary text-primary-foreground hover:bg-primary/90 mt-8"
                >
                  Edit Profile
                </Button>
              </div>
            ) : (
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-foreground mb-2">Full Name</label>
                  <Input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="bg-input border-border text-foreground"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-foreground mb-2">Phone Number</label>
                  <Input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+1 (555) 000-0000"
                    className="bg-input border-border text-foreground"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-foreground mb-2">Address</label>
                  <Input
                    type="text"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    placeholder="123 Main Street"
                    className="bg-input border-border text-foreground"
                  />
                </div>

                <div className="flex gap-4 pt-4">
                  <Button
                    onClick={handleSave}
                    disabled={updateProfile.isPending}
                    className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90 flex items-center gap-2"
                  >
                    <Save size={18} />
                    {updateProfile.isPending ? 'Saving...' : 'Save Changes'}
                  </Button>
                  <Button
                    onClick={() => setIsEditing(false)}
                    variant="ghost"
                    className="flex-1 text-foreground hover:bg-muted/50"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
