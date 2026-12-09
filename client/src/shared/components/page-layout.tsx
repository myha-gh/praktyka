import type { ReactNode } from "react"

export default function PageLayout({ children, actions }: { children: ReactNode; actions: ReactNode }) {
  return (
    <>
      {children}
      <div className="page-actions fixed z-40 bottom-(--page-actions-bottom) left-1/2 -translate-x-1/2 flex items-center justify-center flex-wrap w-max max-w-[calc(100%-16px)] gap-1 p-1 border border-border rounded-[11px] bg-[#101011] shadow-[0_5px_18px_#0006] empty:hidden [&>:only-child[data-variant=default]]:shadow-[0_5px_18px_#0006] has-[>:only-child[data-variant=default]]:p-0 has-[>:only-child[data-variant=default]]:border-0 has-[>:only-child[data-variant=default]]:bg-transparent max-[767px]:flex-nowrap max-[767px]:[&_.view-switch]:flex-nowrap" role="group" aria-label="Дії сторінки">{actions}</div>
    </>
  )
}
