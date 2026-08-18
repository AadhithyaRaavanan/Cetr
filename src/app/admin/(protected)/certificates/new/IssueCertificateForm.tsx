"use client";

import { useActionState } from "react";
import {
  issueCertificateAction,
  type IssueCertificateActionState,
} from "@/lib/certificates/actions";

const initialState: IssueCertificateActionState = {};

const inputClass =
  "mt-1 w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-cream outline-none placeholder:text-cream/30 focus:border-blue";
const labelClass = "block text-sm font-medium text-cream/80";
const legendClass = "text-sm font-semibold text-cream";

export function IssueCertificateForm({
  templates,
}: {
  templates: { id: string; name: string; organizationName: string }[];
}) {
  const [state, formAction, isPending] = useActionState(
    issueCertificateAction,
    initialState
  );

  const fieldError = (field: string) => state.fieldErrors?.[field];

  return (
    <form
      action={formAction}
      className="space-y-6 rounded-2xl border border-white/10 bg-navy-soft p-6"
    >
      <fieldset className="space-y-4">
        <legend className={legendClass}>Recipient</legend>
        <div>
          <label className={labelClass} htmlFor="recipientFullName">
            Full name
          </label>
          <input
            id="recipientFullName"
            name="recipientFullName"
            required
            className={inputClass}
          />
          {fieldError("recipientFullName") && (
            <p className="mt-1 text-xs text-danger">
              {fieldError("recipientFullName")}
            </p>
          )}
        </div>
        <div>
          <label className={labelClass} htmlFor="recipientEmail">
            Email
          </label>
          <input
            id="recipientEmail"
            name="recipientEmail"
            type="email"
            required
            className={inputClass}
          />
          {fieldError("recipientEmail") && (
            <p className="mt-1 text-xs text-danger">
              {fieldError("recipientEmail")}
            </p>
          )}
        </div>
        <div>
          <label className={labelClass} htmlFor="recipientPhone">
            Phone (optional)
          </label>
          <input
            id="recipientPhone"
            name="recipientPhone"
            className={inputClass}
          />
        </div>
      </fieldset>

      <fieldset className="space-y-4">
        <legend className={legendClass}>Certificate</legend>
        <div>
          <label className={labelClass} htmlFor="title">
            Certificate title
          </label>
          <input
            id="title"
            name="title"
            placeholder="Certificate of Completion"
            required
            className={inputClass}
          />
          {fieldError("title") && (
            <p className="mt-1 text-xs text-danger">{fieldError("title")}</p>
          )}
        </div>
        <div>
          <label className={labelClass} htmlFor="programName">
            Program / course / workshop
          </label>
          <input id="programName" name="programName" required className={inputClass} />
          {fieldError("programName") && (
            <p className="mt-1 text-xs text-danger">
              {fieldError("programName")}
            </p>
          )}
        </div>
        <div>
          <label className={labelClass} htmlFor="description">
            Description (optional)
          </label>
          <textarea
            id="description"
            name="description"
            rows={3}
            className={inputClass}
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelClass} htmlFor="issueDate">
              Issue date
            </label>
            <input
              id="issueDate"
              name="issueDate"
              type="date"
              required
              className={`${inputClass} [color-scheme:dark]`}
            />
            {fieldError("issueDate") && (
              <p className="mt-1 text-xs text-danger">
                {fieldError("issueDate")}
              </p>
            )}
          </div>
          <div>
            <label className={labelClass} htmlFor="completionDate">
              Completion date (optional)
            </label>
            <input
              id="completionDate"
              name="completionDate"
              type="date"
              className={`${inputClass} [color-scheme:dark]`}
            />
          </div>
        </div>
        <div>
          <label className={labelClass} htmlFor="templateId">
            Certificate template
          </label>
          <select
            id="templateId"
            name="templateId"
            required
            className={inputClass}
            defaultValue=""
          >
            <option value="" disabled className="bg-navy">
              Select a template
            </option>
            {templates.map((template) => (
              <option key={template.id} value={template.id} className="bg-navy">
                {template.name} — {template.organizationName}
              </option>
            ))}
          </select>
          {fieldError("templateId") && (
            <p className="mt-1 text-xs text-danger">
              {fieldError("templateId")}
            </p>
          )}
        </div>
      </fieldset>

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
        {isPending ? "Issuing…" : "Issue Certificate"}
      </button>
    </form>
  );
}
