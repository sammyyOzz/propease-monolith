'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, Plus } from 'lucide-react';
import api, { getErrorMessage } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { urlBuilder } from '@/lib/query-builder';
import { uploadFilesToCloudinary } from '@/lib/upload';
import { formatDateTime } from '@/lib/format';
import { Conversation, Message } from '@/types/conversation';
import MediaGallery from '@/components/media-gallery';
import MediaPicker, { MediaPreview, previewFromMedia } from '@/components/media-picker';
import { Button } from '@/components/ui/button';
import NewConversationDialog from '../_components/new-conversation-dialog';

// No websockets yet: refresh by polling
const THREAD_POLL_MS = 15_000;
const LIST_POLL_MS = 30_000;

/** Conversations with PropEase management. Admins see everyone's and reply as PropEase. */
export default function MessagesPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [thread, setThread] = useState<{ conversation: Conversation; messages: Message[] } | null>(null);
  const [body, setBody] = useState('');
  const [attachments, setAttachments] = useState<MediaPreview[]>([]);
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [composing, setComposing] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const fetchConversations = useCallback(async () => {
    try {
      const response = await api.get<{ data: { data: Conversation[] } }>(urlBuilder.conversations.list({ limit: 100 }));
      setConversations(response.data.data);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load messages'));
    }
  }, []);

  const fetchThread = useCallback(async (id: string) => {
    try {
      const response = await api.get<{ data: { conversation: Conversation; messages: Message[] } }>(
        urlBuilder.conversations.get(id)
      );
      setThread(response.data);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load conversation'));
    }
  }, []);

  // Conversation list, plus ?c=<id> to open one directly (e.g. from the Tenants page)
  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get('c');
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reading the URL once on mount
    if (fromUrl) setSelectedId(fromUrl);
    fetchConversations();
    const timer = setInterval(fetchConversations, LIST_POLL_MS);
    return () => clearInterval(timer);
  }, [fetchConversations]);

  useEffect(() => {
    if (!selectedId) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- data fetch when a thread opens
    fetchThread(selectedId).then(fetchConversations);
    const timer = setInterval(() => fetchThread(selectedId), THREAD_POLL_MS);
    return () => clearInterval(timer);
  }, [selectedId, fetchThread, fetchConversations]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [thread?.messages.length]);

  const handleSend = async () => {
    if (!selectedId || !body.trim()) return;
    setSending(true);
    setError('');
    try {
      const uploaded = await uploadFilesToCloudinary(attachments.filter((a) => a.file).map((a) => a.file!));
      await api.post(urlBuilder.conversations.reply(selectedId), { body: body.trim(), attachments: uploaded });
      setBody('');
      setAttachments([]);
      await Promise.all([fetchThread(selectedId), fetchConversations()]);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to send message'));
    } finally {
      setSending(false);
    }
  };

  // My messages sit on the right
  const isMine = (message: Message) => (isAdmin ? message.fromAdmin : !message.fromAdmin);

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Messages</h1>
          <p className="text-gray-400 mt-1">
            {isAdmin ? 'Conversations with tenants and landlords' : 'Talk to the PropEase team'}
          </p>
        </div>
        {!isAdmin && (
          <Button onClick={() => setComposing(true)}>
            <Plus className="w-4 h-4 mr-1" />
            New message
          </Button>
        )}
      </div>

      {error && <p className="text-red-500 mb-4">{error}</p>}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Conversation list (on phones, hidden while a conversation is open) */}
        <div className={`bg-black border border-white/10 rounded-lg overflow-hidden ${selectedId ? 'hidden lg:block' : ''}`}>
          {conversations.length === 0 ? (
            <p className="text-gray-400 text-sm p-6">No conversations yet.</p>
          ) : (
            <ul>
              {conversations.map((conversation) => (
                <li key={conversation._id}>
                  <button
                    onClick={() => setSelectedId(conversation._id)}
                    className={`w-full text-left px-4 py-3 border-b border-white/10 transition-colors ${
                      selectedId === conversation._id ? 'bg-white/10' : 'hover:bg-white/5'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className={`truncate ${conversation.unread ? 'text-white font-semibold' : 'text-gray-200'}`}>
                        {conversation.subject}
                      </p>
                      {conversation.unread && <span className="w-2 h-2 rounded-full bg-yellow-400 shrink-0" />}
                    </div>
                    <p className="text-xs text-gray-500 truncate">
                      {isAdmin && `${conversation.user?.firstName} ${conversation.user?.lastName} · `}
                      {conversation.property?.title ? `${conversation.property.title} · ` : ''}
                      {formatDateTime(conversation.lastMessageAt)}
                    </p>
                    <p className="text-sm text-gray-400 truncate">{conversation.lastMessagePreview}</p>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Thread */}
        <div className={`lg:col-span-2 bg-black border border-white/10 rounded-lg flex-col min-h-[28rem] ${selectedId ? 'flex' : 'hidden lg:flex'}`}>
          {!thread || thread.conversation._id !== selectedId ? (
            <p className="text-gray-400 text-sm p-6">Select a conversation.</p>
          ) : (
            <>
              <div className="px-6 py-4 border-b border-white/10">
                <button onClick={() => setSelectedId(null)} className="lg:hidden flex items-center gap-1 text-sm text-gray-400 hover:text-white mb-2">
                  <ArrowLeft className="w-4 h-4" />
                  All messages
                </button>
                <p className="text-white font-semibold">{thread.conversation.subject}</p>
                <p className="text-xs text-gray-500">
                  {isAdmin
                    ? `${thread.conversation.user?.firstName} ${thread.conversation.user?.lastName} · ${thread.conversation.user?.email}`
                    : 'PropEase management'}
                  {thread.conversation.property?.title && ` · ${thread.conversation.property.title}`}
                </p>
              </div>
              <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4 max-h-[32rem]">
                {thread.messages.map((message) => (
                  <div key={message._id} className={`flex ${isMine(message) ? 'justify-end' : 'justify-start'}`}>
                    <div
                      className={`max-w-[80%] rounded-lg px-4 py-2 ${
                        isMine(message) ? 'bg-yellow-400 text-black' : 'bg-white/10 text-white'
                      }`}
                    >
                      <p className="text-xs opacity-70 mb-1">
                        {message.fromAdmin ? 'PropEase' : `${message.sender?.firstName} ${message.sender?.lastName}`}
                        {isAdmin && message.fromAdmin && ` (${message.sender?.firstName})`} ·{' '}
                        {formatDateTime(message.createdAt)}
                      </p>
                      <p className="whitespace-pre-wrap text-sm">{message.body}</p>
                      <MediaGallery items={message.attachments.map(previewFromMedia)} />
                    </div>
                  </div>
                ))}
                <div ref={bottomRef} />
              </div>
              <div className="border-t border-white/10 p-4 space-y-3">
                <textarea
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  rows={3}
                  maxLength={5000}
                  placeholder="Write a reply"
                  className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
                />
                <MediaPicker items={attachments} onChange={setAttachments} accept="image/*,video/*,application/pdf" />
                <div className="flex justify-end">
                  <Button onClick={handleSend} disabled={sending || !body.trim()}>
                    {sending ? 'Sending...' : 'Send'}
                  </Button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      <NewConversationDialog
        open={composing}
        onClose={() => setComposing(false)}
        onCreated={(id) => {
          setSelectedId(id);
          fetchConversations();
        }}
      />
    </div>
  );
}
