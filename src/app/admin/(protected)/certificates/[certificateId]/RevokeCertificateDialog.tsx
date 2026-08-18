"use client";

import { useActionState, useRef } from "react";
import {
  revokeCertificateAction,
  type RevokeCertificateActionState,
} from "@/lib/certificates/actions";

const initialState: RevokeCertificateActionState = {};

export function RevokeCertificateDialog({
  certificateId,
}: {
  certificateId: string;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [state, formAction, isPending] = useActionState(
    revokeCertificateAction,
    initialState
  );

  return (
    <>
      <button
        type="button"
        onClick={() => dialogRef.current?.showModal()}
        className="rounded-full border border-danger/40 px-4 py-2 text-sm font-medium text-danger hover:bg-danger/10"
      >
        Revoke Certificate
      </button>

      <dialog
        ref={dialogRef}
        className="w-full max-w-sm rounded-2xl border border-white/10 bg-navy-soft p-6 text-cream backdrop:bg-black/60"
      >
        <h2 className="text-lg font-semibold text-cream">
          Revoke this certificate?
        </h2>
        <p className="mt-1 text-sm text-cream/50">
          This will mark {certificateId} as revoked. Its public verification
          page will show &ldquo;Certificate Revoked&rdquo; going forward. This
          cannot be undone.
        </p>
        <form action={formAction} className="mt-4 space-y-3">
          <input type="hidden" name="certificateId" value={certificateId} />
          <textarea
            name="reason"
            required
            rows={3}
            placeholder="Reason for revocation"
            className="w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-cream outline-none placeholder:text-cream/30 focus:border-blue"
          />
          {state.error && (
            <p className="text-sm text-danger">{state.error}</p>
          )}
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              className="rounded-full border border-white/15 px-4 py-2 text-sm font-medium text-cream hover:bg-white/5"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="rounded-full bg-danger px-4 py-2 text-sm font-medium text-white hover:bg-danger/80 disabled:opacity-60"
            >
              {isPending ? "Revoking…" : "Confirm Revoke"}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
