import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Clock3, Plus, TrendingDown, XCircle } from "lucide-react";
import FinanceStatusCard from "../FinanceStatusCard.jsx";
import ExpenseForm from "./ExpenseForm";
import FinanceRecordsTable, {
  type FinanceRecord,
} from "../FinanceRecordsTable";
import {
  getExpenses,
  updateExpenseStatus,
} from "../../../../services/financeService.js";

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const getRecordDate = (record: FinanceRecord) => {
  const value = record.expenseDate || record.createdAt;
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState<FinanceRecord[]>([]);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [updatingId, setUpdatingId] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);

  useEffect(() => {
    let active = true;

    const loadExpenses = async () => {
      setLoading(true);
      setError("");
      try {
        const result = await getExpenses();
        if (!Array.isArray(result)) {
          throw new Error("Expense data was not returned in the expected format.");
        }
        if (active) {
          setExpenses(result as FinanceRecord[]);
          setHasLoaded(true);
        }
      } catch (requestError) {
        if (active) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Unable to load expense data.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadExpenses();
    const intervalId = window.setInterval(loadExpenses, 60_000);
    return () => {
      active = false;
      window.clearInterval(intervalId);
    };
  }, [refreshKey]);

  const metrics = useMemo(() => {
    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);
    const monthExpenses = expenses.filter((expense) => {
      const date = getRecordDate(expense);
      return (
        date !== null &&
        date.getFullYear() === monthStart.getFullYear() &&
        date.getMonth() === monthStart.getMonth()
      );
    });

    const total = (records: FinanceRecord[]) =>
      records.reduce((sum, record) => {
        const amount = Number(record.amount);
        return Number.isFinite(amount) ? sum + amount : sum;
      }, 0);
    const approved = monthExpenses.filter(
      (expense) => String(expense.status || "pending").toLowerCase() === "approved",
    );
    const pending = monthExpenses.filter(
      (expense) => String(expense.status || "pending").toLowerCase() === "pending",
    );
    const rejected = monthExpenses.filter(
      (expense) => String(expense.status || "pending").toLowerCase() === "rejected",
    );

    return {
      total: total(monthExpenses),
      approved: total(approved),
      pending: total(pending),
      rejected: total(rejected),
      approvedCount: approved.length,
      pendingCount: pending.length,
      rejectedCount: rejected.length,
    };
  }, [expenses]);

  const handleStatusChange = async (
    id: string,
    status: "approved" | "rejected",
  ) => {
    setUpdatingId(id);
    setActionError("");
    try {
      await updateExpenseStatus(id, status);
      setRefreshKey((key) => key + 1);
    } catch (requestError) {
      setActionError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to update expense status.",
      );
    } finally {
      setUpdatingId("");
    }
  };

  if (loading && !hasLoaded) {
    return (
      <section
        aria-live="polite"
        className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500"
      >
        Loading expense data…
      </section>
    );
  }

  if (error && !hasLoaded) {
    return (
      <section
        role="alert"
        className="rounded-xl border border-red-200 bg-white p-5 text-sm text-red-700"
      >
        <p className="font-semibold">Expense data could not be loaded.</p>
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
            Expenses
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Monitor business spending and manage expense approvals.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsFormOpen(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-3.5 py-2 text-sm font-medium text-white shadow-sm hover:bg-violet-700 cursor-pointer"
        >
          <Plus aria-hidden="true" className="size-4" />
          Add Expense
        </button>
      </header>

      {error && (
        <p role="alert" className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Refresh failed: {error}. Showing the latest loaded data.
        </p>
      )}
      {actionError && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {actionError}
        </p>
      )}

      <section aria-label="Expense summary">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <FinanceStatusCard
            label="Total Expenses"
            value={currencyFormatter.format(metrics.total)}
            icon={TrendingDown}
            footer={<span className="rounded-full bg-violet-50 px-2 py-1 font-medium text-violet-700">This month</span>}
          />
          <FinanceStatusCard
            label="Approved"
            value={currencyFormatter.format(metrics.approved)}
            icon={CheckCircle2}
            footer={<span className="rounded-full bg-emerald-50 px-2 py-1 font-medium text-emerald-700">{metrics.approvedCount} approved</span>}
          />
          <FinanceStatusCard
            label="Awaiting Approval"
            value={currencyFormatter.format(metrics.pending)}
            icon={Clock3}
            footer={<span className="rounded-full bg-amber-50 px-2 py-1 font-medium text-amber-700">{metrics.pendingCount} pending</span>}
          />
          <FinanceStatusCard
            label="Rejected"
            value={currencyFormatter.format(metrics.rejected)}
            icon={XCircle}
            footer={<span className="rounded-full bg-red-50 px-2 py-1 font-medium text-red-700">{metrics.rejectedCount} rejected</span>}
          />
        </div>
      </section>

      <FinanceRecordsTable
        records={expenses}
        kind="expense"
        onStatusChange={(id, status) => void handleStatusChange(id, status)}
        updatingId={updatingId}
      />

      {isFormOpen && (
        <ExpenseForm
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
