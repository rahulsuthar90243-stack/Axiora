import { useState, type FormEvent } from "react";
import { CalendarDays, Link2, X } from "lucide-react";
import { createRevenue } from "../../../../services/financeService.js";

const today = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};

const createReference = () =>
  `REV-${new Date().getFullYear()}-${Date.now().toString().slice(-6)}`;

const currencyFormatter = (currency: string) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
const inputClassName =
  "mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-700 outline-none focus:border-violet-400";
const labelClassName = "block text-xs font-medium text-slate-700";

export default function RevenueForm({
  onClose,
  onSaved,
}: {
  onClose: () => void;
  onSaved: () => void;
}) {
  const [title, setTitle] = useState("");
  const [receivedFrom, setReceivedFrom] = useState("");
  const [category, setCategory] = useState("");
  const [revenueDate, setRevenueDate] = useState(today);
  const [referenceNumber, setReferenceNumber] = useState(createReference);
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [depositTo, setDepositTo] = useState("Business checking •• 4821");
  const [paymentMethod, setPaymentMethod] = useState("bank_transfer");
  const [receiptUrl, setReceiptUrl] = useState("");
  const [internalNote, setInternalNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const numericAmount = Number(amount) || 0;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      await createRevenue({
        title: title.trim(),
        receivedFrom: receivedFrom.trim(),
        category: category.trim(),
        revenueDate,
        referenceNumber: referenceNumber.trim(),
        amount: numericAmount,
        currency,
        depositTo,
        paymentMethod,
        receiptUrl: receiptUrl.trim(),
        description: internalNote.trim(),
      });
      onSaved();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to save revenue.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/40"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="revenue-form-title"
        className="ml-auto flex h-full w-full max-w-[560px] flex-col bg-white shadow-2xl"
      >
        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-7">
            <header className="flex items-start justify-between gap-4">
              <div>
                <h2 id="revenue-form-title" className="text-sm font-semibold text-slate-900">
                  Revenue details
                </h2>
                <p className="mt-1 text-[11px] text-slate-500">
                  Use this form for income that is not linked to an invoice.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close revenue form"
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X aria-hidden="true" className="size-4" />
              </button>
            </header>

            <p className="mt-4 rounded-md bg-violet-50 px-3 py-2 text-[10px] leading-4 text-violet-700">
              For an invoiced sale, use Record payment to avoid counting income twice.
            </p>

            <div className="mt-4 space-y-3">
              <label className={labelClassName}>
                Revenue title *
                <input
                  required
                  maxLength={120}
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  className={inputClassName}
                  placeholder="Partner referral commission"
                />
              </label>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className={labelClassName}>
                  Received from *
                  <input
                    required
                    maxLength={120}
                    value={receivedFrom}
                    onChange={(event) => setReceivedFrom(event.target.value)}
                    className={inputClassName}
                    placeholder="Customer or organization"
                  />
                </label>
                <label className={labelClassName}>
                  Category *
                  <select
                    required
                    value={category}
                    onChange={(event) => setCategory(event.target.value)}
                    className={inputClassName}
                  >
                    <option value="" disabled>Select category</option>
                    <option>Referral income</option>
                    <option>Subscriptions</option>
                    <option>Services</option>
                    <option>Consulting</option>
                    <option>Product sales</option>
                    <option>Other</option>
                  </select>
                </label>
                <label className={`${labelClassName} relative`}>
                  Revenue date *
                  <input
                    required
                    type="date"
                    value={revenueDate}
                    onChange={(event) => setRevenueDate(event.target.value)}
                    className={inputClassName}
                  />
                  <CalendarDays aria-hidden="true" className="pointer-events-none absolute right-3 top-8 size-3.5 text-slate-400" />
                </label>
                <label className={labelClassName}>
                  Reference number
                  <input
                    maxLength={80}
                    value={referenceNumber}
                    onChange={(event) => setReferenceNumber(event.target.value)}
                    className={inputClassName}
                  />
                </label>
              </div>
            </div>

            <section className="mt-5 border-t border-slate-100 pt-4">
              <h3 className="text-sm font-semibold text-slate-900">Deposit details</h3>
              <p className="mt-1 text-[11px] text-slate-500">
                Choose the account that received this income.
              </p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <label className={labelClassName}>
                  Amount received *
                  <input
                    required
                    min="0.01"
                    step="0.01"
                    type="number"
                    value={amount}
                    onChange={(event) => setAmount(event.target.value)}
                    className={inputClassName}
                    placeholder="0.00"
                  />
                </label>
                <label className={labelClassName}>
                  Currency
                  <select
                    value={currency}
                    onChange={(event) => setCurrency(event.target.value)}
                    className={inputClassName}
                  >
                    <option value="USD">USD — US Dollar</option>
                    <option value="INR">INR — Indian Rupee</option>
                    <option value="EUR">EUR — Euro</option>
                    <option value="GBP">GBP — British Pound</option>
                  </select>
                </label>
                <label className={labelClassName}>
                  Deposit to *
                  <select
                    value={depositTo}
                    onChange={(event) => setDepositTo(event.target.value)}
                    className={inputClassName}
                  >
                    <option>Business checking •• 4821</option>
                    <option>Business savings •• 6630</option>
                    <option>Cash</option>
                    <option>Other account</option>
                  </select>
                </label>
                <label className={labelClassName}>
                  Payment method *
                  <select
                    value={paymentMethod}
                    onChange={(event) => setPaymentMethod(event.target.value)}
                    className={inputClassName}
                  >
                    <option value="bank_transfer">Bank transfer</option>
                    <option value="card">Card</option>
                    <option value="cash">Cash</option>
                    <option value="upi">UPI</option>
                    <option value="other">Other</option>
                  </select>
                </label>
              </div>
            </section>

            <label className={`${labelClassName} mt-4`}>
              Supporting document URL (optional)
              <span className="mt-1 flex min-h-12 items-center gap-2 rounded-lg border border-dashed border-violet-200 bg-violet-50/40 px-3">
                <Link2 aria-hidden="true" className="size-4 shrink-0 text-violet-600" />
                <input
                  type="url"
                  value={receiptUrl}
                  onChange={(event) => setReceiptUrl(event.target.value)}
                  className="min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-violet-500"
                  placeholder="Paste a link to a remittance or statement"
                />
              </span>
            </label>

            <label className={`${labelClassName} mt-4`}>
              Internal note
              <textarea
                rows={3}
                maxLength={500}
                value={internalNote}
                onChange={(event) => setInternalNote(event.target.value)}
                className="mt-1 w-full resize-y rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-700 outline-none focus:border-violet-400"
                placeholder="Add an internal note"
              />
            </label>

            <section className="mt-4 rounded-lg bg-slate-50 p-3">
              <h3 className="text-xs font-semibold text-slate-800">Revenue summary</h3>
              <dl className="mt-2 space-y-2 text-[11px]">
                <div className="flex justify-between gap-4 text-slate-500">
                  <dt>Category</dt>
                  <dd className="text-slate-700">{category || "—"}</dd>
                </div>
                <div className="flex justify-between gap-4 border-t border-slate-200 pt-2 font-semibold text-violet-700">
                  <dt>Total revenue</dt>
                  <dd className="text-base">{currencyFormatter(currency).format(numericAmount)}</dd>
                </div>
              </dl>
            </section>

            {error && <p role="alert" className="mt-3 text-xs text-red-700">{error}</p>}
          </div>

          <footer className="flex shrink-0 items-center justify-between border-t border-slate-100 bg-slate-50 px-5 py-3 text-[10px] text-slate-400 sm:px-7">
            <span>* Required fields</span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-md border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-md bg-violet-600 px-3 py-2 text-xs font-medium text-white hover:bg-violet-700 disabled:opacity-60 cursor-pointer"
              >
                {saving ? "Saving…" : "Save revenue"}
              </button>
            </div>
          </footer>
        </form>
      </aside>
    </div>
  );
}
