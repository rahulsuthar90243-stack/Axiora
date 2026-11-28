import { useEffect, useMemo, useState } from "react";
import { CircleDollarSign, Plus, ReceiptText, TrendingUp } from "lucide-react";
import FinanceStatusCard from "../FinanceStatusCard.jsx";
import RevenueForm from "./RevenueForm";
import FinanceRecordsTable, {
  type FinanceRecord,
} from "../FinanceRecordsTable";
import {
  getPayments,
  getRevenues,
} from "../../../../services/financeService.js";

interface PaymentHistoryRecord {
  _id?: string;
  amount?: number | string;
  paymentDate?: string;
  status?: string;
  transactionId?: string;
  notes?: string;
  customerId?: string | { username?: string; name?: string; email?: string };
  invoiceId?: string | { invoiceNumber?: string };
}

const getRecordDate = (record: FinanceRecord) => {
  const value = record.paymentDate || record.revenueDate || record.createdAt;
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

const formatCurrencyTotals = (records: FinanceRecord[]) => {
  const totals = new Map<string, number>();
  records.forEach((record) => {
    const currency = record.currency || "INR";
    const amount = Number(record.amount);
    if (Number.isFinite(amount)) {
      totals.set(currency, (totals.get(currency) || 0) + amount);
    }
  });

  if (!totals.size) {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(0);
  }

  return Array.from(totals, ([currency, amount]) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(amount),
  ).join(" · ");
};

export default function RevenuesPage() {
  const [revenues, setRevenues] = useState<FinanceRecord[]>([]);
  const [payments, setPayments] = useState<PaymentHistoryRecord[]>([]);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [isFormOpen, setIsFormOpen] = useState(false);

  useEffect(() => {
    let active = true;

    const loadRevenues = async () => {
      setLoading(true);
      setError("");
      const [revenueResult, paymentResult] = await Promise.allSettled([
        getRevenues(),
        getPayments(),
      ]);

      if (!active) return;

      const errors: string[] = [];
      let loadedSourceCount = 0;

      if (revenueResult.status === "fulfilled" && Array.isArray(revenueResult.value)) {
        setRevenues(revenueResult.value as FinanceRecord[]);
        loadedSourceCount += 1;
      } else {
        errors.push(
          `Revenue records: ${
            revenueResult.status === "rejected"
              ? revenueResult.reason instanceof Error
                ? revenueResult.reason.message
                : "Unable to load revenue records."
              : "Unexpected response format."
          }`,
        );
      }

      if (paymentResult.status === "fulfilled" && Array.isArray(paymentResult.value)) {
        setPayments(paymentResult.value as PaymentHistoryRecord[]);
        loadedSourceCount += 1;
      } else {
        errors.push(
          `Payment history: ${
            paymentResult.status === "rejected"
              ? paymentResult.reason instanceof Error
                ? paymentResult.reason.message
                : "Unable to load payment history."
              : "Unexpected response format."
          }`,
        );
      }

      setError(errors.join(" "));
      setHasLoaded((previouslyLoaded) => previouslyLoaded || loadedSourceCount > 0);
      setLoading(false);
    };

    void loadRevenues();
    const intervalId = window.setInterval(loadRevenues, 60_000);
    window.addEventListener("focus", loadRevenues);
    return () => {
      active = false;
      window.clearInterval(intervalId);
      window.removeEventListener("focus", loadRevenues);
    };
  }, [refreshKey]);

  const historyRecords = useMemo<FinanceRecord[]>(() => {
    const revenueRecords = revenues.map((revenue) => ({
      ...revenue,
      recordType: "revenue" as const,
    }));
    const paymentRecords = payments.map((payment) => {
      const invoiceNumber =
        typeof payment.invoiceId === "object"
          ? payment.invoiceId.invoiceNumber
          : undefined;

      return {
        _id: payment._id ? `payment-${payment._id}` : undefined,
        recordType: "payment" as const,
        title: invoiceNumber
          ? `Invoice payment · ${invoiceNumber}`
          : "Customer payment",
        amount: payment.amount,
        category: invoiceNumber ? "Invoice payment" : "Direct payment",
        currency: "INR",
        description: payment.notes,
        receivedFrom:
          typeof payment.customerId === "object"
            ? payment.customerId.username ||
              payment.customerId.name ||
              payment.customerId.email
            : undefined,
        referenceNumber: payment.transactionId || invoiceNumber,
        paymentDate: payment.paymentDate,
        status: payment.status,
      };
    });

    return [...revenueRecords, ...paymentRecords].sort((first, second) => {
      const firstDate = getRecordDate(first)?.getTime() ?? 0;
      const secondDate = getRecordDate(second)?.getTime() ?? 0;
      return secondDate - firstDate;
    });
  }, [payments, revenues]);

  const metrics = useMemo(() => {
    const now = new Date();
    const receivedRecords = historyRecords.filter(
      (record) =>
        record.recordType !== "payment" ||
        String(record.status || "").toLowerCase() === "completed",
    );
    const monthRevenues = receivedRecords.filter((revenue) => {
      const date = getRecordDate(revenue);
      return (
        date !== null &&
        date.getFullYear() === now.getFullYear() &&
        date.getMonth() === now.getMonth()
      );
    });
    const sources = new Set(
      historyRecords
        .map((revenue) => revenue.category?.trim())
        .filter((category): category is string => Boolean(category)),
    );

    return {
      total: formatCurrencyTotals(receivedRecords),
      thisMonth: formatCurrencyTotals(monthRevenues),
      sourceCount: sources.size,
    };
  }, [historyRecords]);

  if (loading && !hasLoaded) {
    return (
      <section
        aria-live="polite"
        className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500"
      >
        Loading revenue data…
      </section>
    );
  }

  if (error && !hasLoaded) {
    return (
      <section
        role="alert"
        className="rounded-xl border border-red-200 bg-white p-5 text-sm text-red-700"
      >
        <p className="font-semibold">Revenue data could not be loaded.</p>
        <p className="mt-1">{error}</p>
        <button
          type="button"
          onClick={() => setRefreshKey((key) => key + 1)}
          className="mt-3 rounded-lg bg-violet-600 px-4 py-2 font-medium text-white hover:bg-violet-700"
        >
          Try again
        </button>
      </section>
    );
  }

  return (
    <div className="mx-auto flex w-full min-w-0 flex-col gap-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            Revenue
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage income streams and track revenue performance.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsFormOpen(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-3.5 py-2 text-sm font-medium text-white shadow-sm hover:bg-violet-700 cursor-pointer"
        >
          <Plus aria-hidden="true" className="size-4" />
          Add Revenue
        </button>
      </header>

      {error && (
        <p role="alert" className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Refresh failed: {error}. Showing the latest loaded data.
        </p>
      )}

      <section aria-label="Revenue summary">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <FinanceStatusCard
            label="Total Revenue"
            value={metrics.total}
            icon={TrendingUp}
            footer={<span className="rounded-full bg-emerald-50 px-2 py-1 font-medium text-emerald-700">{historyRecords.filter((record) => record.recordType !== "payment" || String(record.status || "").toLowerCase() === "completed").length} received</span>}
          />
          <FinanceStatusCard
            label="Revenue This Month"
            value={metrics.thisMonth}
            icon={CircleDollarSign}
            footer={<span className="rounded-full bg-violet-50 px-2 py-1 font-medium text-violet-700">Current month</span>}
          />
          <FinanceStatusCard
            label="Transactions"
            value={String(historyRecords.length)}
            icon={ReceiptText}
            footer={<span className="rounded-full bg-slate-100 px-2 py-1 font-medium text-slate-600">Revenue and payment history</span>}
          />
          <FinanceStatusCard
            label="Revenue Sources"
            value={String(metrics.sourceCount)}
            icon={CircleDollarSign}
            footer={<span className="rounded-full bg-emerald-50 px-2 py-1 font-medium text-emerald-700">{metrics.sourceCount === 1 ? "1 source" : `${metrics.sourceCount} sources`}</span>}
          />
        </div>
      </section>

      <FinanceRecordsTable records={historyRecords} kind="revenue" />

      {isFormOpen && (
        <RevenueForm
          onClose={() => setIsFormOpen(false)}
          onSaved={() => {
            setIsFormOpen(false);
            setRefreshKey((key) => key + 1);
          }}
        />
      )}
    </div>
  );
}
