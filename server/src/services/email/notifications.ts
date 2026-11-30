import { config } from '../../config/config';
import { sendEmail } from '.';

const escapeHtml = (value: string) =>
  value.replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!),
  );

const naira = (kobo: number) =>
  new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' }).format(kobo / 100);

/** A short, plain email: greeting, a few lines, and an optional button link. */
const notify = ({
  to,
  name,
  subject,
  lines,
  link,
}: {
  to?: string | null;
  name?: string;
  subject: string;
  lines: string[];
  link?: { label: string; path: string };
}) => {
  if (!to) return;

  const url = link ? `${config.clientUrl}${link.path}` : undefined;
  const greeting = `Hi${name ? ` ${name}` : ''},`;

  const text = [
    greeting,
    '',
    ...lines,
    ...(url ? ['', `${link!.label}: ${url}`] : []),
    '',
    '— PropEase',
  ].join('\n');
  const html = `
    <p>${escapeHtml(greeting)}</p>
    ${lines.map((line) => `<p>${escapeHtml(line)}</p>`).join('')}
    ${
      url
        ? `<p><a href="${escapeHtml(
            url,
          )}" style="background:#facc15;color:#000;padding:10px 16px;border-radius:6px;text-decoration:none;display:inline-block">${escapeHtml(
            link!.label,
          )}</a></p>`
        : ''
    }
    <p style="color:#666">— PropEase</p>`;

  sendEmail({ to, subject, text, html });
};

export const notifications = {
  newMessage({
    toUser,
    toAdmins,
    recipientName,
    subject,
    body,
    conversationId,
  }: {
    toUser?: string;
    toAdmins?: boolean;
    recipientName?: string;
    subject: string;
    body: string;
    conversationId: string;
  }) {
    notify({
      to: toAdmins ? config.email.adminNotificationEmail : toUser,
      name: recipientName,
      subject: `New message: ${subject}`,
      lines: [body.length > 300 ? `${body.slice(0, 300)}…` : body],
      link: { label: 'Open conversation', path: `/messages?c=${conversationId}` },
    });
  },

  paymentReceived({
    to,
    name,
    amount,
    description,
    reference,
    tenancyId,
  }: {
    to: string;
    name: string;
    amount: number;
    description: string;
    reference: string;
    tenancyId: string;
  }) {
    notify({
      to,
      name,
      subject: `Payment received: ${naira(amount)}`,
      lines: [`We received ${naira(amount)} for ${description}.`, `Reference: ${reference}`],
      link: { label: 'View your rental', path: `/rentals/${tenancyId}` },
    });
  },

  inspectionReport({
    to,
    name,
    propertyTitle,
    condition,
    propertyId,
  }: {
    to: string;
    name: string;
    propertyTitle: string;
    condition: string;
    propertyId: string;
  }) {
    notify({
      to,
      name,
      subject: `Inspection report ready: ${propertyTitle}`,
      lines: [`Your inspection of ${propertyTitle} is complete. Overall condition: ${condition}.`],
      link: { label: 'Read the report', path: `/properties/${propertyId}` },
    });
  },

  applicationDecision({
    to,
    name,
    approved,
    propertyTitle,
    note,
  }: {
    to: string;
    name: string;
    approved: boolean;
    propertyTitle: string;
    note?: string;
  }) {
    notify({
      to,
      name,
      subject: approved
        ? `Application approved: ${propertyTitle}`
        : `Application update: ${propertyTitle}`,
      lines: [
        approved
          ? `Good news — your application for ${propertyTitle} has been approved. Your rental is now on your dashboard.`
          : `Your application for ${propertyTitle} was not successful this time.`,
        ...(note ? [`Note: ${note}`] : []),
      ],
      link: { label: 'Go to your dashboard', path: '/dashboard' },
    });
  },

  payoutSent({
    to,
    name,
    amount,
    reference,
  }: {
    to: string;
    name: string;
    amount: number;
    reference: string;
  }) {
    notify({
      to,
      name,
      subject: `Rent payout sent: ${naira(amount)}`,
      lines: [`We've sent you ${naira(amount)}.`, `Transfer reference: ${reference}`],
      link: { label: 'View your statement', path: '/statement' },
    });
  },

  passwordSetup({ to, name, token }: { to: string; name: string; token: string }) {
    notify({
      to,
      name,
      subject: 'Set up your PropEase account',
      lines: [
        'PropEase has created an account for you. Set your password to see your rental, pay rent and contact us.',
        'This link works once and expires in 72 hours.',
      ],
      link: { label: 'Set your password', path: `/auth/set-password?token=${token}` },
    });
  },
};
