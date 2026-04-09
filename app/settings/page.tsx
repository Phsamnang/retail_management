'use client';

import React, { useState } from 'react';
import { DashboardLayout } from '@/components/dashboard-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Field, FieldLabel, FieldGroup } from '@/components/ui/field';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Save, Bell, Lock, User, Globe, CreditCard } from 'lucide-react';

export default function SettingsPage() {
  const [isSaving, setIsSaving] = useState(false);
  const [businessName, setBusinessName] = useState('Retail Pro Inc.');
  const [businessEmail, setBusinessEmail] = useState('contact@retailpro.com');
  const [businessPhone, setBusinessPhone] = useState('+1 (555) 123-4567');
  const [businessAddress, setBusinessAddress] = useState('123 Business St, New York, NY 10001');
  const [taxId, setTaxId] = useState('12-3456789');
  
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [lowStockAlerts, setLowStockAlerts] = useState(true);
  const [orderNotifications, setOrderNotifications] = useState(true);
  const [weeklyReports, setWeeklyReports] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleSaveChanges = async () => {
    setIsSaving(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsSaving(false);
    alert('Settings saved successfully!');
  };

  const handleChangePassword = async () => {
    if (newPassword !== confirmPassword) {
      alert('Passwords do not match!');
      return;
    }
    if (newPassword.length < 8) {
      alert('Password must be at least 8 characters long!');
      return;
    }
    alert('Password changed successfully!');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Settings</h1>
          <p className="text-muted-foreground mt-1">Manage your account, business information, and preferences.</p>
        </div>

        <Tabs defaultValue="business" className="w-full">
          <TabsList className="bg-card border-b border-border rounded-none p-0 h-auto w-full justify-start">
            <TabsTrigger 
              value="business" 
              className="bg-transparent text-foreground data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-4 py-3 flex items-center gap-2"
            >
              <Globe size={18} />
              Business
            </TabsTrigger>
            <TabsTrigger 
              value="notifications" 
              className="bg-transparent text-foreground data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-4 py-3 flex items-center gap-2"
            >
              <Bell size={18} />
              Notifications
            </TabsTrigger>
            <TabsTrigger 
              value="security" 
              className="bg-transparent text-foreground data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-4 py-3 flex items-center gap-2"
            >
              <Lock size={18} />
              Security
            </TabsTrigger>
            <TabsTrigger 
              value="account" 
              className="bg-transparent text-foreground data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-4 py-3 flex items-center gap-2"
            >
              <User size={18} />
              Account
            </TabsTrigger>
          </TabsList>

          <TabsContent value="business" className="mt-0 space-y-6">
            <div className="bg-card border border-border rounded-lg p-6 space-y-4">
              <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
                <Globe size={20} />
                Business Information
              </h3>

              <FieldGroup>
                <FieldLabel htmlFor="businessName">Business Name</FieldLabel>
                <Input
                  id="businessName"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  className="bg-input border-border text-foreground"
                />
              </FieldGroup>

              <FieldGroup>
                <FieldLabel htmlFor="businessEmail">Business Email</FieldLabel>
                <Input
                  id="businessEmail"
                  type="email"
                  value={businessEmail}
                  onChange={(e) => setBusinessEmail(e.target.value)}
                  className="bg-input border-border text-foreground"
                />
              </FieldGroup>

              <FieldGroup>
                <FieldLabel htmlFor="businessPhone">Business Phone</FieldLabel>
                <Input
                  id="businessPhone"
                  value={businessPhone}
                  onChange={(e) => setBusinessPhone(e.target.value)}
                  className="bg-input border-border text-foreground"
                />
              </FieldGroup>

              <FieldGroup>
                <FieldLabel htmlFor="businessAddress">Business Address</FieldLabel>
                <Input
                  id="businessAddress"
                  value={businessAddress}
                  onChange={(e) => setBusinessAddress(e.target.value)}
                  className="bg-input border-border text-foreground"
                />
              </FieldGroup>

              <FieldGroup>
                <FieldLabel htmlFor="taxId">Tax ID</FieldLabel>
                <Input
                  id="taxId"
                  value={taxId}
                  onChange={(e) => setTaxId(e.target.value)}
                  className="bg-input border-border text-foreground"
                />
              </FieldGroup>

              <Button onClick={handleSaveChanges} disabled={isSaving} className="bg-primary text-primary-foreground hover:bg-primary/90 flex items-center gap-2">
                <Save size={18} />
                {isSaving ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="notifications" className="mt-0 space-y-6">
            <div className="bg-card border border-border rounded-lg p-6 space-y-4">
              <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
                <Bell size={20} />
                Notification Preferences
              </h3>

              <div className="space-y-4">
                <div className="flex items-center justify-between py-3 border-b border-border">
                  <div>
                    <p className="text-foreground font-medium">Email Notifications</p>
                    <p className="text-muted-foreground text-sm">Receive email updates for important events</p>
                  </div>
                  <Switch checked={emailNotifications} onCheckedChange={setEmailNotifications} />
                </div>

                <div className="flex items-center justify-between py-3 border-b border-border">
                  <div>
                    <p className="text-foreground font-medium">Low Stock Alerts</p>
                    <p className="text-muted-foreground text-sm">Get notified when inventory is running low</p>
                  </div>
                  <Switch checked={lowStockAlerts} onCheckedChange={setLowStockAlerts} />
                </div>

                <div className="flex items-center justify-between py-3 border-b border-border">
                  <div>
                    <p className="text-foreground font-medium">Order Notifications</p>
                    <p className="text-muted-foreground text-sm">Notify about new orders and sales</p>
                  </div>
                  <Switch checked={orderNotifications} onCheckedChange={setOrderNotifications} />
                </div>

                <div className="flex items-center justify-between py-3">
                  <div>
                    <p className="text-foreground font-medium">Weekly Reports</p>
                    <p className="text-muted-foreground text-sm">Receive weekly business reports</p>
                  </div>
                  <Switch checked={weeklyReports} onCheckedChange={setWeeklyReports} />
                </div>
              </div>

              <Button onClick={handleSaveChanges} disabled={isSaving} className="bg-primary text-primary-foreground hover:bg-primary/90 flex items-center gap-2">
                <Save size={18} />
                {isSaving ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="security" className="mt-0 space-y-6">
            <div className="bg-card border border-border rounded-lg p-6 space-y-4">
              <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
                <Lock size={20} />
                Change Password
              </h3>

              <FieldGroup>
                <FieldLabel htmlFor="currentPassword">Current Password</FieldLabel>
                <Input
                  id="currentPassword"
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="bg-input border-border text-foreground"
                  placeholder="Enter current password"
                />
              </FieldGroup>

              <FieldGroup>
                <FieldLabel htmlFor="newPassword">New Password</FieldLabel>
                <Input
                  id="newPassword"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="bg-input border-border text-foreground"
                  placeholder="Enter new password (min 8 characters)"
                />
              </FieldGroup>

              <FieldGroup>
                <FieldLabel htmlFor="confirmPassword">Confirm Password</FieldLabel>
                <Input
                  id="confirmPassword"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="bg-input border-border text-foreground"
                  placeholder="Confirm new password"
                />
              </FieldGroup>

              <Button onClick={handleChangePassword} className="bg-primary text-primary-foreground hover:bg-primary/90 flex items-center gap-2">
                <Lock size={18} />
                Update Password
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="account" className="mt-0 space-y-6">
            <div className="bg-card border border-border rounded-lg p-6 space-y-4">
              <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
                <User size={20} />
                Account Information
              </h3>

              <div className="space-y-4 py-4">
                <div className="border-b border-border pb-4">
                  <p className="text-muted-foreground text-sm font-medium">User Email</p>
                  <p className="text-foreground font-medium mt-1">admin@retailpro.com</p>
                </div>

                <div className="border-b border-border pb-4">
                  <p className="text-muted-foreground text-sm font-medium">Account Type</p>
                  <p className="text-foreground font-medium mt-1">Administrator</p>
                </div>

                <div className="border-b border-border pb-4">
                  <p className="text-muted-foreground text-sm font-medium">Account Created</p>
                  <p className="text-foreground font-medium mt-1">January 15, 2023</p>
                </div>

                <div>
                  <p className="text-muted-foreground text-sm font-medium">Last Login</p>
                  <p className="text-foreground font-medium mt-1">Today at 9:45 AM</p>
                </div>
              </div>

              <div className="pt-4 border-t border-border">
                <h4 className="text-foreground font-semibold mb-4">Danger Zone</h4>
                <Button variant="outline" className="border-destructive text-destructive hover:bg-destructive/10">
                  Delete Account
                </Button>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
