import { useState, type FormEvent } from 'react';
import { fetchWithAuth } from '@wix/sdk/context';

/*
 * Contact form. Sends to the "Contact Form" in Richie's Wix dashboard
 * (Customers & Leads > Forms & Submissions), which emails him on every submission.
 * Same fields as the form on his old site.
 */
const FORM_ID = '54255a88-07c2-402d-b7c8-1edd5c6e5fc9';

/* Our field names mapped to the keys Wix gave each field in that form */
const WIX_KEYS = {
  name: 'short_answer_4a8b',
  email: 'email_4b39',
  phone: 'phone_3a6b',
  address: 'short_answer_8020',
  subject: 'short_answer_a2ab',
  message: 'long_answer_f10e',
} as const;

type FieldName = keyof typeof WIX_KEYS;

/** Wix needs a country code. "(512) 555-0100" becomes "+15125550100". */
function normalizePhone(value: string) {
  const digits = value.replace(/[^0-9]/g, '');
  if (!digits) return '';
  if (value.trim().startsWith('+')) return `+${digits}`;
  if (digits.length === 10) return `+1${digits}`;
  if (digits.length === 11 && digits.startsWith('1')) return `+${digits}`;
  return `+${digits}`;
}

const FRIENDLY: Record<string, string> = {
  email_4b39: 'Please enter a valid email address.',
  phone_3a6b: 'Please enter a valid phone number.',
  short_answer_4a8b: 'Please enter your name.',
};

export default function ContactForm() {
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const field = 'mt-2 block w-full border border-[#cfd3cc] bg-white px-4 py-3.5 text-[16px] text-ink outline-none transition focus:border-ink';

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending) return;
    const data = new FormData(e.currentTarget);
    const values: Record<string, string> = {};
    for (const name of Object.keys(WIX_KEYS) as FieldName[]) {
      let value = String(data.get(name) ?? '').trim();
      if (name === 'phone') value = normalizePhone(value);
      if (value) values[WIX_KEYS[name]] = value;
    }

    setSending(true);
    setError('');
    try {
      const res = await fetchWithAuth('https://www.wixapis.com/form-submission-service/v4/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ submission: { formId: FORM_ID, submissions: values } }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        const path: string | undefined =
          body?.details?.validationError?.fieldViolations?.[0]?.field ??
          body?.details?.applicationError?.data?.submissionValidationErrors?.errors?.[0]?.errorPath;
        const key = Object.keys(FRIENDLY).find((k) => path?.includes(k));
        throw new Error(key ? FRIENDLY[key] : "Your message didn't send. Please try again, or call us at (512) 373-5949.");
      }
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Your message didn't send. Please try again.");
    } finally {
      setSending(false);
    }
  }

  if (sent) {
    return (
      <div className="bg-white p-8" role="status">
        <p className="text-[22px] font-bold">Thanks for submitting!</p>
        <p className="mt-2 text-[17px] text-[#2b302d]">We look forward to hearing from you!</p>
      </div>
    );
  }

  return (
    <form className="grid gap-5 sm:grid-cols-2" onSubmit={handleSubmit}>
      <label className="text-[15px] font-semibold">
        Name *
        <input name="name" required autoComplete="name" className={field} />
      </label>
      <label className="text-[15px] font-semibold">
        Email *
        <input name="email" type="email" required autoComplete="email" className={field} />
      </label>
      <label className="text-[15px] font-semibold">
        Phone
        <input name="phone" type="tel" autoComplete="tel" className={field} />
      </label>
      <label className="text-[15px] font-semibold">
        Address
        <input name="address" autoComplete="street-address" className={field} />
      </label>
      <label className="text-[15px] font-semibold sm:col-span-2">
        Subject
        <input name="subject" className={field} />
      </label>
      <label className="text-[15px] font-semibold sm:col-span-2">
        Message
        <textarea name="message" rows={5} placeholder="Type your message here..." className={field} />
      </label>
      {error && (
        <p className="text-[15px] font-semibold text-[#9b1c1c] sm:col-span-2" role="alert">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={sending}
        className="inline-flex min-h-14 items-center justify-center bg-ink px-8 text-[16px] font-semibold text-paper transition hover:bg-[#262c28] disabled:opacity-60 sm:col-span-2 sm:justify-self-start"
      >
        {sending ? 'Sending...' : 'Submit'}
      </button>
    </form>
  );
}
