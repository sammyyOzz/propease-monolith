'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Plus, Pencil, Trash2, UserPlus, ShieldCheck, MessageSquare } from 'lucide-react';
import NewConversationDialog from '../_components/new-conversation-dialog';
import api, { getErrorMessage } from '@/lib/api';
import { formatDate } from '@/lib/format';
import { useAuth } from '@/lib/auth';
import { openScreening } from '@/lib/screening';
import { urlBuilder } from '@/lib/query-builder';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface Tenant {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  leaseStartDate: string;
  leaseEndDate: string;
  moveInDate: string;
  property: {
    _id: string;
    title: string;
  };
  unit: {
    _id: string;
    name: string;
  };
  user?: string;
}

export default function TenantsPage() {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [tenantToDelete, setTenantToDelete] = useState<Tenant | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [accountResult, setAccountResult] = useState<{ tenant: Tenant; setupLink: string | null } | null>(null);
  const [copied, setCopied] = useState(false);
  const [messaging, setMessaging] = useState<Tenant | null>(null);

  const fetchTenants = async () => {
    try {
      setLoading(true);
      const response = await api.get<{ success: boolean; data: { tenants: Tenant[] } }>(
        urlBuilder.tenants.list()
      );
      setTenants(response.data.tenants);
    } catch (err: any) {
      setError(err.message || 'Failed to load tenants');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTenants();
  }, []);

  const getLeaseStatus = (leaseEndDate: string) => {
    const endDate = new Date(leaseEndDate);
    const now = new Date();
    if (endDate < now) {
      return { text: 'Expired', color: 'text-red-500' };
    }
    return { text: 'Active', color: 'text-green-500' };
  };

  const router = useRouter();
  const { user } = useAuth();

  const handleScreen = async (tenant: Tenant) => {
    try {
      router.push(`/screenings/${await openScreening({ tenantId: tenant._id })}`);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to open screening'));
    }
  };

  const handleCreateAccount = async (tenant: Tenant) => {
    try {
      const response = await api.post<{ data: { setupToken: string | null } }>(
        urlBuilder.tenants.createAccount(tenant._id),
        {}
      );
      const { setupToken } = response.data;
      setCopied(false);
      setAccountResult({
        tenant,
        setupLink: setupToken ? `${window.location.origin}/auth/set-password?token=${setupToken}` : null,
      });
      await fetchTenants();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to create account'));
    }
  };

  const handleCopyLink = async () => {
    if (!accountResult?.setupLink) return;
    await navigator.clipboard.writeText(accountResult.setupLink);
    setCopied(true);
  };

  const handleDeleteClick = (tenant: Tenant) => {
    setTenantToDelete(tenant);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!tenantToDelete) return;

    try {
      setDeleteLoading(true);
      await api.del(urlBuilder.tenants.delete(tenantToDelete._id));
      setDeleteDialogOpen(false);
      setTenantToDelete(null);
      await fetchTenants();
    } catch (err: any) {
      setError(err.message || 'Failed to delete tenant');
    } finally {
      setDeleteLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="p-4 sm:p-6 lg:p-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-white">Tenants</h1>
            <p className="text-gray-400 mt-1">Manage your tenants</p>
          </div>
        </div>
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-400 mx-auto"></div>
          <p className="text-gray-400 mt-4">Loading tenants...</p>
        </div>
      </div>
    );
  }

  if (tenants.length === 0) {
    return (
      <div className="p-4 sm:p-6 lg:p-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-white">Tenants</h1>
            <p className="text-gray-400 mt-1">Manage your tenants</p>
          </div>
          <Link href="/tenants/add">
            <Button className="bg-yellow-400 text-black hover:bg-yellow-300">
              <Plus className="w-4 h-4 mr-2" />
              Add Tenant
            </Button>
          </Link>
        </div>

        <div className="bg-black border border-white/10 rounded-lg p-12 text-center">
          <p className="text-gray-400 text-lg mb-6">No tenants yet. Add your first tenant.</p>
          <Link href="/tenants/add">
            <Button className="bg-yellow-400 text-black hover:bg-yellow-300">
              <Plus className="w-4 h-4 mr-2" />
              Add Tenant
            </Button>
          </Link>
        </div>

        {/* Delete Dialog - included but tenantToDelete is null here */}
        <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <DialogContent className="bg-black border border-white/10 text-white">
            <DialogHeader>
              <DialogTitle>Delete Tenant</DialogTitle>
              <DialogDescription className="text-gray-400">
                Are you sure you want to delete {tenantToDelete?.firstName} {tenantToDelete?.lastName}?
                This action cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="gap-4">
              <Button
                variant="outline"
                onClick={() => setDeleteDialogOpen(false)}
                className="border-white/20 text-white hover:bg-white/5"
                disabled={deleteLoading}
              >
                Cancel
              </Button>
              <Button
                onClick={handleDeleteConfirm}
                className="bg-red-500 text-white hover:bg-red-600"
                disabled={deleteLoading}
              >
                {deleteLoading ? 'Deleting...' : 'Delete'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Tenants</h1>
          <p className="text-gray-400 mt-1">Manage your tenants</p>
        </div>
        <Link href="/tenants/add">
          <Button className="bg-yellow-400 text-black hover:bg-yellow-300">
            <Plus className="w-4 h-4 mr-2" />
            Add Tenant
          </Button>
        </Link>
      </div>

      {error && (
        <div className="mb-4 bg-red-500/10 border border-red-500 text-red-500 px-4 py-3 rounded">
          {error}
        </div>
      )}

      <div className="bg-black border border-white/10 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full stack-sm">
            <thead>
              <tr className="border-b border-white/10">
                <th className="text-left py-4 px-6 text-sm font-medium text-gray-400">Full Name</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-gray-400">Email</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-gray-400">Phone</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-gray-400">Property</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-gray-400">Unit</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-gray-400">Lease Start</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-gray-400">Lease End</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-gray-400">Move In</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-gray-400">Lease Status</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-gray-400">Actions</th>
              </tr>
            </thead>
            <tbody>
              {tenants.map((tenant) => {
                const leaseStatus = getLeaseStatus(tenant.leaseEndDate);
                return (
                  <tr key={tenant._id} className="border-b border-white/10 last:border-b-0">
                    <td className="py-4 px-6 text-white">
                      {tenant.firstName} {tenant.lastName}
                    </td>
                    <td data-label="Email" className="py-4 px-6 text-gray-300">{tenant.email}</td>
                    <td data-label="Phone" className="py-4 px-6 text-gray-300">{tenant.phone}</td>
                    <td data-label="Property" className="py-4 px-6 text-gray-300">{tenant.property?.title || 'N/A'}</td>
                    <td data-label="Unit" className="py-4 px-6 text-gray-300">{tenant.unit?.name || 'N/A'}</td>
                    <td data-label="Lease Start" className="py-4 px-6 text-gray-300">{formatDate(tenant.leaseStartDate)}</td>
                    <td data-label="Lease End" className="py-4 px-6 text-gray-300">{formatDate(tenant.leaseEndDate)}</td>
                    <td data-label="Move In" className="py-4 px-6 text-gray-300">{formatDate(tenant.moveInDate)}</td>
                    <td data-label="Lease Status" className="py-4 px-6">
                      <span className={`font-medium ${leaseStatus.color}`}>
                        {leaseStatus.text}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2">
                        {user?.role === 'admin' && tenant.user && (
                          <Button
                            variant="ghost"
                            size="icon"
                            title="Message tenant"
                            className="h-8 w-8 text-gray-400 hover:text-yellow-400 hover:bg-yellow-400/10"
                            onClick={() => setMessaging(tenant)}
                          >
                            <MessageSquare className="h-4 w-4" />
                          </Button>
                        )}
                        {user?.role === 'admin' && (
                          <Button
                            variant="ghost"
                            size="icon"
                            title="Background screening"
                            className="h-8 w-8 text-gray-400 hover:text-yellow-400 hover:bg-yellow-400/10"
                            onClick={() => handleScreen(tenant)}
                          >
                            <ShieldCheck className="h-4 w-4" />
                          </Button>
                        )}
                        {!tenant.user && (
                          <Button
                            variant="ghost"
                            size="icon"
                            title="Create account"
                            className="h-8 w-8 text-gray-400 hover:text-yellow-400 hover:bg-yellow-400/10"
                            onClick={() => handleCreateAccount(tenant)}
                          >
                            <UserPlus className="h-4 w-4" />
                          </Button>
                        )}
                        <Link href={`/tenants/${tenant._id}/edit`}>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-gray-400 hover:text-yellow-400 hover:bg-yellow-400/10"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                        </Link>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-gray-400 hover:text-red-500 hover:bg-red-500/10"
                          onClick={() => handleDeleteClick(tenant)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <NewConversationDialog
        open={!!messaging}
        onClose={() => setMessaging(null)}
        onCreated={(id) => router.push(`/messages?c=${id}`)}
        recipient={
          messaging
            ? { userId: messaging.user!, tenancyId: messaging._id, name: `${messaging.firstName} ${messaging.lastName}` }
            : undefined
        }
      />

      {/* Account created Dialog */}
      <Dialog open={!!accountResult} onOpenChange={(open) => !open && setAccountResult(null)}>
        <DialogContent className="bg-black border border-white/10 text-white">
          <DialogHeader>
            <DialogTitle>
              {accountResult?.setupLink ? 'Account Created' : 'Account Linked'}
            </DialogTitle>
            <DialogDescription className="text-gray-400">
              {accountResult?.setupLink
                ? `Send this link to ${accountResult.tenant.firstName} so they can set their password. It works once and expires in 72 hours.`
                : `${accountResult?.tenant.email} already had a PropEase account, so the tenant record is now linked to it.`}
            </DialogDescription>
          </DialogHeader>
          {accountResult?.setupLink && (
            <div className="flex gap-2">
              <input
                readOnly
                value={accountResult.setupLink}
                onFocus={(e) => e.target.select()}
                className="flex-1 px-3 py-2 bg-white/5 border border-white/10 rounded text-gray-300 text-sm"
              />
              <Button onClick={handleCopyLink} className="bg-yellow-400 text-black hover:bg-yellow-300">
                {copied ? 'Copied' : 'Copy'}
              </Button>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setAccountResult(null)} className="border-white/20 text-white hover:bg-white/5">
              Done
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="bg-black border border-white/10 text-white">
          <DialogHeader>
            <DialogTitle>Delete Tenant</DialogTitle>
            <DialogDescription className="text-gray-400">
              Are you sure you want to delete {tenantToDelete?.firstName} {tenantToDelete?.lastName}?
              This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-4">
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
              className="border-white/20 text-white hover:bg-white/5"
              disabled={deleteLoading}
            >
              Cancel
            </Button>
            <Button
              onClick={handleDeleteConfirm}
              className="bg-red-500 text-white hover:bg-red-600"
              disabled={deleteLoading}
            >
              {deleteLoading ? 'Deleting...' : 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
