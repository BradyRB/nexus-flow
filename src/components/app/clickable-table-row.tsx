"use client";

import { useRouter } from "next/navigation";

import { TableRow } from "@/components/ui/table";

export function ClickableTableRow({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  const router = useRouter();

  return (
    <TableRow
      className="cursor-pointer"
      onClick={(event) => {
        const target = event.target as HTMLElement;

        if (target.closest("a,button,[role='button']")) {
          return;
        }

        router.push(href);
      }}
    >
      {children}
    </TableRow>
  );
}
