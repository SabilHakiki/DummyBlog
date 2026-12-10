import { useState } from "react";
import api from "../api";
import { useToast } from "../hooks/useToast";

function Contact() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const { showToast } = useToast();

  async function handleSubmit(event) {
    event.preventDefault();
    setSending(true);
    try {
      const response = await api.post("/public/contact", { name, email, message });
      showToast(response.data?.message || "Pesan terkirim. Terima kasih!");
      setName("");
      setEmail("");
      setMessage("");
    } catch (error) {
      showToast(
        error.response?.data?.message || "Gagal mengirim pesan. Coba lagi nanti.",
        "error",
      );
    } finally {
      setSending(false);
    }
  }

  const inputClass =
    "mt-1 block w-full rounded-lg border border-gray-300 bg-gray-50 px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white";

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
        Kontak
      </h1>
      <p className="mt-3 text-gray-600 dark:text-gray-400">
        Punya pertanyaan, saran artikel, atau laporan masalah? Kirim pesan
        lewat formulir berikut.
      </p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        <div>
          <label htmlFor="contact-name" className="text-sm font-medium text-gray-900 dark:text-white">
            Nama
          </label>
          <input
            id="contact-name"
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
            className={inputClass}
            autoComplete="name"
          />
        </div>
        <div>
          <label htmlFor="contact-email" className="text-sm font-medium text-gray-900 dark:text-white">
            Email
          </label>
          <input
            id="contact-email"
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className={inputClass}
            autoComplete="email"
          />
        </div>
        <div>
          <label htmlFor="contact-message" className="text-sm font-medium text-gray-900 dark:text-white">
            Pesan
          </label>
          <textarea
            id="contact-message"
            required
            rows="5"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            className={inputClass}
          />
        </div>
        <button
          type="submit"
          disabled={sending}
          className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {sending ? "Mengirim..." : "Kirim pesan"}
        </button>
      </form>
    </div>
  );
}

export default Contact;
