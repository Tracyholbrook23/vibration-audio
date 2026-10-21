import { useState } from 'react';

/* Contact form UI. Submissions connect to Wix Forms once the store is linked. */
export default function ContactForm() {
  const [sent, setSent] = useState(false);
  const field = 'mt-2 block w-full border border-[#cfd3cc] bg-white px-4 py-3.5 text-[16px] text-ink outline-none transition focus:border-ink';

  if (sent) {
    return (
      <div className="bg-white p-8" role="status">
        <p className="text-[22px] font-bold">Thanks for submitting!</p>
        <p className="mt-2 text-[17px] text-[#2b302d]">We look forward to hearing from you!</p>
        <p className="mt-4 text-[14px] text-[#5b625d]">Preview build: messages start sending once the form is connected to Wix.</p>
      </div>
    );
  }

  return (
    <form
      className="grid gap-5 sm:grid-cols-2"
      onSubmit={(e) => {
        e.preventDefault();
        setSent(true);
      }}
    >
      <label className="text-[15px] font-semibold">
        Name
        <input name="name" required autoComplete="name" className={field} />
      </label>
      <label className="text-[15px] font-semibold">
        Phone
        <input name="phone" type="tel" autoComplete="tel" className={field} />
      </label>
      <label className="text-[15px] font-semibold sm:col-span-2">
        Email
        <input name="email" type="email" required autoComplete="email" className={field} />
      </label>
      <label className="text-[15px] font-semibold sm:col-span-2">
        Message
        <textarea name="message" required rows={5} className={field} />
      </label>
      <button type="submit" className="inline-flex min-h-14 items-center justify-center bg-ink px-8 text-[16px] font-semibold text-paper transition hover:bg-[#262c28] sm:col-span-2 sm:justify-self-start">
        Submit
      </button>
    </form>
  );
}
