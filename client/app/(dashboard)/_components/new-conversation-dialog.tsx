'use client';

import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '@/lib/api';
import { urlBuilder } from '@/lib/query-builder';
import { Tenancy } from '@/types/tenancy';
import { Property } from '@/types/property';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

const inputClass =
  'w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400';

/**
 * Start a conversation. Tenants/landlords message PropEase about one of their
 * rentals or properties; admins pass `recipient` to message a specific user.
 */
export default function NewConversationDialog({
  open,
  onClose,
  onCreated,
  recipient,
}: {
  open: boolean;
  onClose: () => void;
  onCreated: (conversationId: string) => void;
  recipient?: { userId: string; tenancyId?: string; name: string };
}) {
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [context, setContext] = useState('');
  const [tenancies, setTenancies] = useState<Tenancy[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Tenants/landlords can tag the conversation with one of their rentals or properties
  useEffect(() => {
    if (!open || recipient) return;
    api
      .get<{ data: { tenancies: Tenancy[] } }>(urlBuilder.tenants.mine())
      .then((response) => setTenancies(response.data.tenancies))
      .catch(() => setTenancies([]));
    api
      .get<{ data: { data: Property[] } }>(urlBuilder.properties.mine({ limit: 100 }))
      .then((response) => setProperties(response.data.data))
      .catch(() => setProperties([]));
  }, [open, recipient]);

  const handleClose = () => {
    setSubject('');
    setBody('');
    setContext('');
    setError('');
    onClose();
  };

  const handleSend = async () => {
    if (!subject.trim() || !body.trim()) {
      setError('Add a subject and a message');
      return;
    }
    const [contextType, contextId] = context.split(':');
    setSubmitting(true);
    try {
      const response = await api.post<{ data: { conversation: { _id: string } } }>(urlBuilder.conversations.start(), {
        subject: subject.trim(),
        body: body.trim(),
        ...(recipient
          ? { userId: recipient.userId, tenancyId: recipient.tenancyId }
          : contextType === 'tenancy'
            ? { tenancyId: contextId }
            : contextType === 'property'
              ? { propertyId: contextId }
              : {}),
      });
      onCreated(response.data.conversation._id);
      handleClose();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to send message'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && handleClose()}>
      <DialogContent className="bg-black border border-white/10 text-white">
        <DialogHeader>
          <DialogTitle>New Message</DialogTitle>
          <DialogDescription className="text-gray-400">
            {recipient ? `To ${recipient.name}` : 'To PropEase management'}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          {!recipient && (tenancies.length > 0 || properties.length > 0) && (
            <div>
              <label className="block text-sm font-medium text-white mb-1">About</label>
              <select value={context} onChange={(e) => setContext(e.target.value)} className={inputClass}>
                <option value="" className="bg-black">
                  General
                </option>
                {tenancies.map((t) => (
                  <option key={t._id} value={`tenancy:${t._id}`} className="bg-black">
                    My rental: {t.property?.title} — {t.unit?.name}
                  </option>
                ))}
                {properties.map((p) => (
                  <option key={p._id} value={`property:${p._id}`} className="bg-black">
                    My property: {p.title}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-white mb-1">Subject *</label>
            <input value={subject} onChange={(e) => setSubject(e.target.value)} maxLength={200} className={inputClass} />
          </div>
          <div>
            <label className="block text-sm font-medium text-white mb-1">Message *</label>
            <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={4} maxLength={5000} className={inputClass} />
          </div>
          {error && <p className="text-sm text-red-500">{error}</p>}
        </div>
        <DialogFooter className="gap-4">
          <Button variant="outline" onClick={handleClose} disabled={submitting}>
            Cancel
          </Button>
          <Button onClick={handleSend} disabled={submitting}>
            {submitting ? 'Sending...' : 'Send'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
