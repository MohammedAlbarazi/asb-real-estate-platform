"use client";

import { useFormStatus } from "react-dom";
import { ButtonAction } from "@/components/ui/Button";
import { ArrowForward } from "@/components/ui/Icon";

export function SubmitButton({
  label,
  pendingLabel,
  disabled = false,
}: {
  label: string;
  pendingLabel: string;
  disabled?: boolean;
}) {
  const { pending } = useFormStatus();

  return (
    <ButtonAction
      type="submit"
      size="lg"
      disabled={pending || disabled}
      className="w-full sm:w-auto"
    >
      {pending ? (
        <>
          <span
            aria-hidden="true"
            className="h-4 w-4 animate-spin rounded-full border-2 border-navy-950/30 border-t-navy-950"
          />
          {pendingLabel}
        </>
      ) : (
        <>
          {label}
          <ArrowForward className="h-5 w-5" />
        </>
      )}
    </ButtonAction>
  );
}
