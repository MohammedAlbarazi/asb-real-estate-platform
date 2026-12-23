"use client";

/**
 * Submit button that asks first. Destructive admin actions are one click from
 * the list, so the confirm is the only thing between a stray tap and a deleted
 * listing.
 */
export function ConfirmButton({
  message,
  className,
  children,
}: {
  message: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="submit"
      className={className}
      onClick={(event) => {
        if (!window.confirm(message)) event.preventDefault();
      }}
    >
      {children}
    </button>
  );
}
