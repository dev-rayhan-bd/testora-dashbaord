import type { TestArchiveRow } from "@/lib/test-archive-data";
import ArchiveRow from "./ArchiveRow";

type Props = {
  rows: TestArchiveRow[];
  startIndex: number;
  isLoading?: boolean;
  emptyMessage?: string;
  onEdit?: (id: string) => void;
  footer?: React.ReactNode;
};

const COLUMN_COUNT = 11;

export default function TestArchiveTable({
  rows,
  startIndex,
  isLoading,
  emptyMessage = "No tests match your search.",
  onEdit,
  footer,
}: Props) {
  return (
    <section className="overflow-hidden rounded-lg border border-[#dce7f2] bg-white">
      <div className="overflow-x-auto">
        <table className="w-full min-w-275 text-left">
          <thead className="bg-[#f3f7fb] text-[11px] font-medium tracking-wide text-[#6f859b] uppercase">
            <tr>
              <th className="px-4 py-2.5">ID</th>
              <th className="px-4 py-2.5">Title</th>
              <th className="px-4 py-2.5">Category</th>
              <th className="px-4 py-2.5">Year</th>
              <th className="px-4 py-2.5">Subject Category</th>
              <th className="px-4 py-2.5">Type</th>
              <th className="px-4 py-2.5">Access</th>
              <th className="px-4 py-2.5">Questions</th>
              <th className="px-4 py-2.5">Duration</th>
              <th className="px-4 py-2.5">Status</th>
              <th className="px-4 py-2.5">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading
              ? Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="animate-pulse border-b border-[#ecf2f8]">
                    {Array.from({ length: COLUMN_COUNT }).map((__, j) => (
                      <td key={j} className="px-4 py-3">
                        <div className="h-3 rounded bg-[#e8f0f8]" />
                      </td>
                    ))}
                  </tr>
                ))
              : rows.map((row, index) => (
                  <ArchiveRow
                    key={row.id}
                    row={row}
                    serialNumber={startIndex + index + 1}
                    onEdit={onEdit}
                  />
                ))}
            {!isLoading && rows.length === 0 && (
              <tr>
                <td
                  colSpan={COLUMN_COUNT}
                  className="px-5 py-10 text-center text-sm text-[#90a3b6]"
                >
                  {emptyMessage}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {footer}
    </section>
  );
}
