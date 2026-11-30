import { config } from '../../src/config/config';
import { ResendProvider } from '../../src/services/email/resend.provider';
import { notifications } from '../../src/services/email/notifications';

const mockFetch = (status: number, body: unknown = {}) =>
  jest
    .fn()
    .mockResolvedValue({ ok: status >= 200 && status < 300, status, json: async () => body });

const flush = () => new Promise((resolve) => setImmediate(resolve));

describe('email', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    Object.assign(config.resend, { apiKey: 're_test', baseUrl: 'https://api.resend.com' });
    Object.assign(config.email, {
      from: 'PropEase <notifications@example.com>',
      adminNotificationEmail: 'team@example.com',
    });
    Object.assign(config, { clientUrl: 'https://app.example.com' });
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  it('ResendProvider posts to /emails with a Bearer key', async () => {
    const fetchMock = mockFetch(200, { id: 'abc' });
    global.fetch = fetchMock;

    await new ResendProvider().send({
      to: 'a@b.co',
      subject: 'Hi',
      text: 'Hello',
      html: '<p>Hello</p>',
    });

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('https://api.resend.com/emails');
    expect(init.headers.Authorization).toBe('Bearer re_test');
    expect(JSON.parse(init.body)).toEqual({
      from: 'PropEase <notifications@example.com>',
      to: ['a@b.co'],
      subject: 'Hi',
      text: 'Hello',
      html: '<p>Hello</p>',
    });
  });

  it('ResendProvider throws on an error response', async () => {
    global.fetch = mockFetch(422, { message: 'Invalid from address' });

    await expect(
      new ResendProvider().send({ to: 'a@b.co', subject: 'Hi', text: 'x', html: 'x' }),
    ).rejects.toThrow('Resend 422: Invalid from address');
  });

  it('notifications build a linked email and escape HTML', async () => {
    const fetchMock = mockFetch(200);
    global.fetch = fetchMock;

    notifications.newMessage({
      toUser: 'tenant@example.com',
      recipientName: 'Ada',
      subject: 'Leak',
      body: '<b>Plumber</b> tomorrow',
      conversationId: 'c1',
    });
    await flush();

    const sent = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(sent.to).toEqual(['tenant@example.com']);
    expect(sent.subject).toBe('New message: Leak');
    expect(sent.text).toContain('https://app.example.com/messages?c=c1');
    expect(sent.html).toContain('&lt;b&gt;Plumber&lt;/b&gt;');
    expect(sent.html).not.toContain('<b>Plumber</b>');
  });

  it('messages from users go to the team inbox', async () => {
    const fetchMock = mockFetch(200);
    global.fetch = fetchMock;

    notifications.newMessage({ toAdmins: true, subject: 'Help', body: 'Hi', conversationId: 'c2' });
    await flush();

    expect(JSON.parse(fetchMock.mock.calls[0][1].body).to).toEqual(['team@example.com']);
  });

  it('skips sending (no request) when Resend is not configured', async () => {
    Object.assign(config.resend, { apiKey: '' });
    const fetchMock = mockFetch(200);
    global.fetch = fetchMock;

    notifications.payoutSent({ to: 'l@example.com', name: 'L', amount: 100, reference: 'TRF' });
    await flush();

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('a failed send never throws to the caller', async () => {
    global.fetch = jest.fn().mockRejectedValue(new Error('network down'));

    expect(() =>
      notifications.payoutSent({ to: 'l@example.com', name: 'L', amount: 100, reference: 'TRF' }),
    ).not.toThrow();
    await flush();
  });
});
