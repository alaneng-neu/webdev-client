export default function ConfirmDialog({
  id,
  title,
  message,
  onConfirm,
  onCancel,
}: {
  id: string;
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      id={id}
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md rounded-lg bg-white shadow-lg">
        <div className="border-b border-neutral-200 px-4 py-3">
          <h3 className="m-0 text-lg font-semibold">{title}</h3>
        </div>
        <p className="m-0 px-4 py-3">{message}</p>
        <div className="flex justify-end gap-2 border-t border-neutral-200 px-4 py-3">
          <button
            type="button"
            onClick={onCancel}
            className="rounded border border-neutral-300 bg-white px-3 py-1.5 text-sm"
            id={`${id}-no`}
          >
            No
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white"
            id={`${id}-yes`}
          >
            Yes
          </button>
        </div>
      </div>
    </div>
  );
}
