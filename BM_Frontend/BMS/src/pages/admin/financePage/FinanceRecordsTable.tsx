import { useMemo, useState, type ChangeEvent } from "react";
import {
  Check,
  Download,
  Eye,
  Search,
  X,
} from "lucide-react";
import FinanceTable from "./FinanceTable.jsx";

type FinanceRecordKind = "expense" | "revenue";

interface FinanceParty {
  _id?: string;
  username?: string;
  name?: string;
  email?: string;
  invoiceNumber?: string;
}

interface FinanceReference {
  _id?: string;
  invoiceNumber?: string;
}

interface FinancePartyDetails {
  username?: string;
  name?: string;
  email?: string;
}

export interface FinanceRecord {
  _id?: string;
  recordType?: "revenue" | "payment";
  title?: string;
  amount?: number | string;
  amountBeforeTax?: number | string;
  category?: string;
  currency?: string;
  description?: string;
  depositTo?: string;
  paidFrom?: string;
  paymentMethod?: string;
  paymentStatus?: string;
  receivedFrom?: string;
  referenceNumber?: string;
  taxRate?: number | string;
  vendor?: string;
  expenseDate?: string;
  revenueDate?: string;
  paymentDate?: string;
  createdAt?: string;
  status?: string;
  transactionId?: string;
  customerId?: string | FinancePartyDetails;
  invoiceId?: string | FinanceReference;
  createdBy?: string | FinanceParty;
  approvedBy?: string | FinanceParty;
}

const PAGE_SIZE = 8;
const dateFormatter = new Intl.DateTimeFormat("en-IN", {
  month: "short",
  day: "2-digit",
  year: "numeric",
});
const inputClassName =
  "h-10 min-w-0 rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-600 outline-none focus:border-violet-400";
const statusStyles: Record<string, string> = {
  approved: "bg-emerald-50 text-emerald-700",
  received: "bg-emerald-50 text-emerald-700",
  pending: "bg-amber-50 text-amber-700",
  rejected: "bg-red-50 text-red-700",
  refunded: "bg-slate-100 text-slate-600",
  failed: "bg-red-50 text-red-700",
};

const getRecordDate = (record: FinanceRecord, kind: FinanceRecordKind) => {
  const value =
    (kind === "expense"
      ? record.expenseDate
      : record.paymentDate || record.revenueDate) ||
    record.createdAt;
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

const getDateKey = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

const getRecordDateKey = (record: FinanceRecord, kind: FinanceRecordKind) => {
  const date = getRecordDate(record, kind);
  return date ? getDateKey(date) : "";
};

const getStatus = (record: FinanceRecord, kind: FinanceRecordKind) =>
  kind === "revenue"
    ? record.recordType === "payment"
      ? String(record.status || "pending").toLowerCase() === "completed"
        ? "received"
        : String(record.status || "pending").toLowerCase()
      : "received"
    : String(record.status || "pending").toLowerCase();

const getPersonName = (party?: string | FinanceParty) => {
  if (!party) return "—";
  if (typeof party === "string") return "User";
  return party.username || party.name || party.email || "—";
};

const formatDate = (record: FinanceRecord, kind: FinanceRecordKind) => {
  const date = getRecordDate(record, kind);
  return date ? dateFormatter.format(date) : "—";
};

const formatAmount = (value?: string | number, currency = "INR") => {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "—";
  const recordCurrency = ["INR", "USD", "EUR", "GBP"].includes(currency)
    ? currency
    : "INR";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: recordCurrency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
};

const escapeCsvCell = (value: unknown) => {
  const text = String(value ?? "");
  const safeText = /^[\s]*[=+\-@]/.test(text) ? `'${text}` : text;
  return `"${safeText.replace(/"/g, '""')}"`;
};

export default function FinanceRecordsTable({
  records,
  kind,
  onStatusChange,
  updatingId,
}: {
  records: FinanceRecord[];
  kind: FinanceRecordKind;
  onStatusChange?: (id: string, status: "approved" | "rejected") => void;
  updatingId?: string;
}) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [page, setPage] = useState(1);
  const [selectedRecord, setSelectedRecord] = useState<FinanceRecord | null>(null);
  const isExpense = kind === "expense";
  const itemLabel = isExpense ? "expenses" : "revenue";
  const categories = useMemo(
    () =>
      Array.from(
        new Set(
          records
            .map((record) => record.category?.trim())
            .filter((category): category is string => Boolean(category)),
        ),
      ).sort((first, second) => first.localeCompare(second)),
    [records],
  );

  const filteredRecords = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase();

    return records.filter((record) => {
      const recordId = record._id || "";
      const matchesSearch =
        !normalizedSearch ||
        [
          record.title || "",
          record.category || "",
          record.vendor || "",
          record.receivedFrom || getPersonName(record.customerId),
          record.referenceNumber || "",
          record.transactionId || "",
          recordId,
        ]
          .some((value) => value.toLocaleLowerCase().includes(normalizedSearch));
      const matchesStatus =
        !statusFilter || getStatus(record, kind) === statusFilter;
      const matchesCategory =
        !categoryFilter || record.category === categoryFilter;
      const dateKey = getRecordDateKey(record, kind);

      return (
        matchesSearch &&
        matchesStatus &&
        matchesCategory &&
        (!dateFrom || (dateKey !== "" && dateKey >= dateFrom)) &&
        (!dateTo || (dateKey !== "" && dateKey <= dateTo))
      );
    });
  }, [categoryFilter, dateFrom, dateTo, kind, records, search, statusFilter]);

  const totalPages = Math.max(Math.ceil(filteredRecords.length / PAGE_SIZE), 1);
  const currentPage = Math.min(page, totalPages);
  const pageRecords = filteredRecords.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );
  const firstRow = filteredRecords.length ? (currentPage - 1) * PAGE_SIZE + 1 : 0;
  const lastRow = Math.min(currentPage * PAGE_SIZE, filteredRecords.length);

  const updateFilter =
    (setter: (value: string) => void) =>
    (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      setter(event.target.value);
      setPage(1);
    };

  const handleExport = () => {
    const headers = isExpense
      ? ["Expense", "Category", "Submitted by", "Amount", "Date", "Status"]
      : ["Revenue", "Category", "Received from", "Amount", "Currency", "Date", "Status"];
    const rows = filteredRecords.map((record) => [
      record.title || "Untitled",
      record.category || "Other",
      isExpense
        ? getPersonName(record.createdBy)
        : record.receivedFrom || getPersonName(record.customerId),
      Number(record.amount) || 0,
      ...(!isExpense ? [record.currency || "INR"] : []),
      formatDate(record, kind),
      getStatus(record, kind),
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map(escapeCsvCell).join(","))
      .join("\r\n");
    const url = URL.createObjectURL(
      new Blob([csv], { type: "text/csv;charset=utf-8;" }),
    );
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${itemLabel}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <FinanceTable
        toolbar={
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-[minmax(180px,1fr)_auto_auto_auto_auto_auto]">
            <label className="relative min-w-0">
              <Search
                aria-hidden="true"
                className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400"
              />
              <span className="sr-only">Search {itemLabel}</span>
              <input
                type="search"
                value={search}
                onChange={updateFilter(setSearch)}
                placeholder={`Search ${isExpense ? "expense" : "revenue"} or category...`}
                className={`${inputClassName} w-full pl-9`}
              />
            </label>

            <label>
              <span className="sr-only">Filter by status</span>
              <select
                value={statusFilter}
                onChange={updateFilter(setStatusFilter)}
                className={inputClassName}
              >
                <option value="">All Statuses</option>
                {isExpense ? (
                  <>
                    <option value="approved">Approved</option>
                    <option value="pending">Pending</option>
                    <option value="rejected">Rejected</option>
                  </>
                ) : (
                  <>
                    <option value="received">Received</option>
                    <option value="pending">Pending</option>
                    <option value="refunded">Refunded</option>
                    <option value="failed">Failed</option>
                  </>
                )}
              </select>
            </label>

            <label>
              <span className="sr-only">Filter by category</span>
              <select
                value={categoryFilter}
                onChange={updateFilter(setCategoryFilter)}
                className={inputClassName}
              >
                <option value="">All Categories</option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </label>

            <label>
              <span className="sr-only">Start date</span>
              <input
                aria-label="Start date"
                type="date"
                value={dateFrom}
                onChange={updateFilter(setDateFrom)}
                className={inputClassName}
              />
            </label>

            <label>
              <span className="sr-only">End date</span>
              <input
                aria-label="End date"
                type="date"
                value={dateTo}
                onChange={updateFilter(setDateTo)}
                className={inputClassName}
              />
            </label>
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              Export <Download aria-hidden="true" className="size-3.5" />
            </button>
          </div>
        }
        columns={[
          { label: isExpense ? "Expense" : "Revenue" },
          { label: isExpense ? "Category" : "Source" },
          { label: isExpense ? "Submitted by" : "Received from" },
          { label: "Amount", align: "right" },
          { label: "Date" },
          { label: "Status" },
          { label: "Action", align: "right" },
        ]}
        hasRows={pageRecords.length > 0}
        emptyMessage={
          records.length
            ? "No records match these filters."
            : `No ${itemLabel} have been recorded yet.`
        }
        firstRow={firstRow}
        lastRow={lastRow}
        totalRows={filteredRecords.length}
        itemLabel={itemLabel}
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setPage}
      >
        {pageRecords.map((record) => {
          const id = record._id || "";
          const status = getStatus(record, kind);
          const canReview = isExpense && status === "pending" && Boolean(id);

          return (
            <tr key={id || `${record.title}-${record.createdAt}`} className="text-xs">
              <td className="px-4 py-3">
                <p className="font-medium text-slate-800">
                  {record.title || "Untitled"}
                </p>
                <p className="mt-0.5 text-[10px] text-slate-400">
                  {record.referenceNumber ||
                    (id ? `${isExpense ? "EXP" : "REV"}-${id.slice(-8).toUpperCase()}` : "—")}
                </p>
              </td>
              <td className="px-4 py-3 text-slate-600">
                {record.category || "Other"}
              </td>
              <td className="px-4 py-3 text-slate-600">
                {isExpense
                  ? getPersonName(record.createdBy)
                  : record.receivedFrom || getPersonName(record.customerId)}
              </td>
              <td
                className={`px-4 py-3 text-right font-medium ${
                  isExpense ? "text-slate-700" : "text-emerald-600"
                }`}
              >
                {formatAmount(record.amount, record.currency)}
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                {formatDate(record, kind)}
              </td>
              <td className="px-4 py-3">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-medium capitalize ${
                    statusStyles[status] || "bg-slate-100 text-slate-600"
                  }`}
                >
                  <span aria-hidden="true" className="size-1 rounded-full bg-current" />
                  {status === "received" ? "Received" : status}
                </span>
              </td>
              <td className="px-4 py-3">
                <div className="flex items-center justify-end gap-1">
                  <button
                    type="button"
                    onClick={() => setSelectedRecord(record)}
                    aria-label={`View ${record.title || itemLabel}`}
                    className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100"
                  >
                    <Eye aria-hidden="true" className="size-3.5" />
                  </button>
                  {canReview && (
                    <>
                      <button
                        type="button"
                        disabled={updatingId === id}
                        onClick={() => onStatusChange?.(id, "approved")}
                        aria-label={`Approve ${record.title || "expense"}`}
                        className="rounded-md p-1.5 text-emerald-600 hover:bg-emerald-50 disabled:opacity-40"
                      >
                        <Check aria-hidden="true" className="size-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={updatingId === id}
                        onClick={() => onStatusChange?.(id, "rejected")}
                        aria-label={`Reject ${record.title || "expense"}`}
                        className="rounded-md p-1.5 text-red-600 hover:bg-red-50 disabled:opacity-40"
                      >
                        <X aria-hidden="true" className="size-3.5" />
                      </button>
                    </>
                  )}
                </div>
              </td>
            </tr>
          );
        })}
      </FinanceTable>

      {selectedRecord && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelectedRecord(null);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="finance-record-details-title"
            className="w-full max-w-md rounded-xl bg-white p-5 shadow-xl"
          >
            <header className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="finance-record-details-title"
                  className="text-lg font-semibold text-slate-900"
                >
                  {selectedRecord.title || "Finance record"}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {selectedRecord.category || "Other"} · {formatDate(selectedRecord, kind)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRecord(null)}
                aria-label="Close details"
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X aria-hidden="true" className="size-4" />
              </button>
            </header>
            <dl className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Amount</dt>
                <dd className="font-semibold text-slate-900">
                  {formatAmount(selectedRecord.amount, selectedRecord.currency)}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Status</dt>
                <dd className="capitalize text-slate-800">
                  {getStatus(selectedRecord, kind)}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">
                  {isExpense ? "Submitted by" : "Received from"}
                </dt>
                <dd className="text-right text-slate-800">
                  {isExpense
                    ? getPersonName(selectedRecord.createdBy)
                    : selectedRecord.receivedFrom ||
                      getPersonName(selectedRecord.customerId)}
                </dd>
              </div>
              {isExpense && selectedRecord.vendor && (
                <div className="flex justify-between gap-4">
                    <dt className="text-slate-500">Vendor</dt>
                    <dd className="text-right text-slate-800">
                      {selectedRecord.vendor}
                    </dd>
                </div>
              )}
              <div className="border-t border-slate-100 pt-3">
                <dt className="text-slate-500">Description</dt>
                <dd className="mt-1 whitespace-pre-wrap text-slate-800">
                  {selectedRecord.description || "No description provided."}
                </dd>
              </div>
            </dl>
          </section>
        </div>
      )}
    </>
  );
}
