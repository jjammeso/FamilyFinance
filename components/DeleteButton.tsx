// components/DeleteButton.tsx
'use client';
import { deleteDebt } from "@/app/action/actions";

export default function DeleteButton({ id }: { id: number }) {
  return (
    <button
      onClick={async () => {
        if (confirm("Are you sure you want to delete this debt?")) {
          await deleteDebt(id);
        }
      }}
      className="bg-red-600 text-white px-4 py-2 rounded cursor-pointer"
    >
      Delete
    </button>
  );
}
