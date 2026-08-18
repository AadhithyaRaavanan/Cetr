"use client";

import { useActionState } from "react";
import { bulkIssueAction, type BulkIssueActionState } from "./actions";

const initialState: BulkIssueActionState = {};

const inputClass =
  "mt-1 w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-cream outline-none placeholder:text-cream/30 focus:border-blue";
const labelClass = "block text-sm font-medium text-cream/80";

export function BulkIssueForm({
  templates,
}: {
  templates: { id: string; name: string; organizationName: string }[];
}) {
  const [state, formAction, isPending] = useActionState(
    bulkIssueAction,
    initialState
  );

  return (
    <div className="space-y-6">
      <form
        action={formAction}
        className="space-y-4 rounded-2xl border border-white/10 bg-navy-soft p-6"
      >
        <div>
          <label className={labelClass} htmlFor="templateId">
            Certificate template
          </label>
          <select
            id="templateId"
            name="templateId"
            required
            defaultValue=""
            className={inputClass}
          >
            <option value="" disabled className="bg-navy">
              Select a template
            </option>
            {templates.map((t) => (
              <option key={t.id} value={t.id} className="bg-navy">
                {t.name} — {t.organizationName}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelClass} htmlFor="defaultTitle">
            Certificate title (applied to every row)
          </label>
          <input
            id="defaultTitle"
            name="defaultTitle"
            placeholder="Certificate of Completion"
            required
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="csvFile">
            CSV file
          </label>
          <input
            id="csvFile"
            name="csvFile"
            type="file"
            accept=".csv,text/csv"
            required
            className={`${inputClass} file:mr-3 file:rounded-full file:border-0 file:bg-blue file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-white`}
          />
        </div>

        {state.error && (
          <p className="text-sm text-danger" role="alert">
            {state.error}
          </p>
        )}

        <button
          type="submit"
          disabled={isPending}
          className="w-full rounded-full bg-blue px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-deep disabled:opacity-60"
        >
          {isPending ? "Processing…" : "Upload and Issue"}
        </button>
      </form>

      {state.result && (
        <div className="rounded-2xl border border-white/10 bg-navy-soft p-6">
          <div className="flex gap-6 text-sm">
            <p className="text-cream">
              Total rows:{" "}
              <span className="font-semibold">{state.result.totalRows}</span>
            </p>
            <p className="text-lime">
              Successful:{" "}
              <span className="font-semibold">
                {state.result.successCount}
              </span>
            </p>
            <p className="text-danger">
              Failed:{" "}
              <span className="font-semibold">
                {state.result.failureCount}
              </span>
            </p>
          </div>

          <table className="mt-4 w-full text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 text-xs uppercase tracking-wide text-cream/40">
                <th className="py-2 pr-3 font-medium">Row</th>
                <th className="py-2 pr-3 font-medium">Status</th>
                <th className="py-2 pr-3 font-medium">Certificate / Error</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {state.result.rows.map((row) => (
                <tr key={row.rowNumber}>
                  <td className="py-2 pr-3 text-cream/70">{row.rowNumber}</td>
                  <td className="py-2 pr-3">
                    <span
                      className={
                        row.status === "SUCCESS"
                          ? "rounded-full bg-lime/15 px-2 py-0.5 text-xs font-medium text-lime"
                          : "rounded-full bg-danger/15 px-2 py-0.5 text-xs font-medium text-danger"
                      }
                    >
                      {row.status}
                    </span>
                  </td>
                  <td className="py-2 pr-3 text-cream/70">
                    {row.certificateId ?? row.errorMessage}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
