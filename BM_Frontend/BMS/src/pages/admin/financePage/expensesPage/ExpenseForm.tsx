import { useState, type FormEvent } from "react";
import { CalendarDays, Link2, X } from "lucide-react";
import { createExpense } from "../../../../services/financeService.js";

const today = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};

const createReference = () =>
  `EXP-${new Date().getFullYear()}-${Date.now().toString().slice(-6)}`;

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const inputClassName =
  "mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-700 outline-none focus:border-violet-400";
const labelClassName = "block text-xs font-medium text-slate-700";

export default function ExpenseForm({
  onClose,
  onSaved,
}: {
  onClose: () => void;
  onSaved: () => void;
}) {
  const [title, setTitle] = useState("");
  const [vendor, setVendor] = useState("");
  const [category, setCategory] = useState("");
  const [expenseDate, setExpenseDate] = useState(today);
  const [referenceNumber, setReferenceNumber] = useState(createReference);
  const [subtotal, setSubtotal] = useState("");
  const [taxRate, setTaxRate] = useState("0");
  const [paidFrom, setPaidFrom] = useState("Business card •• 9204");
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [paymentStatus, setPaymentStatus] = useState("paid");
  const [receiptUrl, setReceiptUrl] = useState("");
  const [internalNote, setInternalNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const baseAmount = Number(subtotal) || 0;
  const taxAmount = baseAmount * (Number(taxRate) / 100);
  const totalAmount = Math.round((baseAmount + taxAmount) * 100) / 100;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      await createExpense({
        title: title.trim(),
        vendor: vendor.trim(),
        category: category.trim(),
        expenseDate,
        referenceNumber: referenceNumber.trim(),
        amountBeforeTax: baseAmount,
        taxRate: Number(taxRate),
        amount: totalAmount,
        paidFrom,
        paymentMethod,
        paymentStatus,
        receiptUrl: receiptUrl.trim(),
        description: internalNote.trim(),
      });
      onSaved();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to save expense.",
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
        aria-labelledby="expense-form-title"
        className="ml-auto flex h-full w-full max-w-[560px] flex-col bg-white shadow-2xl"
      >
        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-7">
            <header className="flex items-start justify-between gap-4">
              <div>
                <h2 id="expense-form-title" className="text-sm font-semibold text-slate-900">
                  Expense details
                </h2>
                <p className="mt-1 text-[11px] text-slate-500">
                  Keep an accurate record of your business spending.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close expense form"
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X aria-hidden="true" className="size-4" />
              </button>
            </header>

            <div className="mt-5 space-y-3">
              <label className={labelClassName}>
                Expense title *
                <input
                  required
                  maxLength={120}
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  className={inputClassName}
                  placeholder="Design software subscription"
                />
              </label>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className={labelClassName}>
                  Vendor *
                  <input
                    required
                    maxLength={120}
                    value={vendor}
                    onChange={(event) => setVendor(event.target.value)}
                    className={inputClassName}
                    placeholder="Vendor name"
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
                    <option>Software & subscriptions</option>
                    <option>Travel</option>
                    <option>Office</option>
                    <option>Salaries</option>
                    <option>Marketing</option>
                    <option>Utilities</option>
                    <option>Other</option>
                  </select>
                </label>
                <label className={`${labelClassName} relative`}>
                  Expense date *
                  <input
                    required
                    type="date"
                    value={expenseDate}
                    onChange={(event) => setExpenseDate(event.target.value)}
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
              <h3 className="text-sm font-semibold text-slate-900">Payment information</h3>
              <p className="mt-1 text-[11px] text-slate-500">
                Amounts are recorded in Indian rupees.
              </p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <label className={labelClassName}>
                  Amount before tax *
                  <input
                    required
                    min="0.01"
                    step="0.01"
                    type="number"
                    value={subtotal}
                    onChange={(event) => setSubtotal(event.target.value)}
                    className={inputClassName}
                    placeholder="0.00"
                  />
                </label>
                <label className={labelClassName}>
                  Tax rate
                  <select
                    value={taxRate}
                    onChange={(event) => setTaxRate(event.target.value)}
                    className={inputClassName}
                  >
                    <option value="0">No tax — 0%</option>
                    <option value="5">Tax — 5%</option>
                    <option value="8">Tax — 8%</option>
                    <option value="10">Tax — 10%</option>
                    <option value="18">Tax — 18%</option>
                  </select>
                </label>
                <label className={labelClassName}>
                  Paid from *
                  <select
                    value={paidFrom}
                    onChange={(event) => {
                      const source = event.target.value;
                      setPaidFrom(source);
                      setPaymentMethod(
                        source.toLowerCase().includes("card")
                          ? "card"
                          : source === "Cash"
                            ? "cash"
                            : source === "UPI"
                              ? "upi"
                              : "bank_transfer",
                      );
                    }}
                    className={inputClassName}
                  >
                    <option>Business card •• 9204</option>
                    <option>Business checking •• 4821</option>
                    <option>Cash</option>
                    <option>UPI</option>
                  </select>
                </label>
                <label className={labelClassName}>
                  Payment status *
                  <select
                    required
                    value={paymentStatus}
                    onChange={(event) => setPaymentStatus(event.target.value)}
                    className={inputClassName}
                  >
                    <option value="paid">Paid</option>
                    <option value="pending">Pending</option>
                    <option value="partially_paid">Partially paid</option>
                  </select>
                </label>
              </div>
            </section>

            <label className={`${labelClassName} mt-4`}>
              Receipt URL (optional)
              <span className="mt-1 flex min-h-12 items-center gap-2 rounded-lg border border-dashed border-violet-200 bg-violet-50/40 px-3">
                <Link2 aria-hidden="true" className="size-4 shrink-0 text-violet-600" />
                <input
                  type="url"
                  value={receiptUrl}
                  onChange={(event) => setReceiptUrl(event.target.value)}
                  className="min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-violet-500"
                  placeholder="Paste a link to your receipt"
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
              <h3 className="text-xs font-semibold text-slate-800">Expense summary</h3>
              <dl className="mt-2 space-y-2 text-[11px]">
                <div className="flex justify-between gap-4 text-slate-500">
                  <dt>Subtotal</dt>
                  <dd>{currencyFormatter.format(baseAmount)}</dd>
                </div>
                <div className="flex justify-between gap-4 text-slate-500">
                  <dt>Tax ({taxRate}%)</dt>
                  <dd>{currencyFormatter.format(taxAmount)}</dd>
                </div>
                <div className="flex justify-between gap-4 border-t border-slate-200 pt-2 font-semibold text-violet-700">
                  <dt>Total expense</dt>
                  <dd className="text-base">{currencyFormatter.format(totalAmount)}</dd>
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
                {saving ? "Saving…" : "Save expense"}
              </button>
            </div>
          </footer>
        </form>
      </aside>
    </div>
  );
}
