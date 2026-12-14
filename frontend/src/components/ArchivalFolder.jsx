const TAB_THEME = {
  ivory: {
    tab: 'bg-[#FFFDF9] text-[#25252B] border-[#D8CEB8]',
    body: 'bg-[#FFFDF9] border-[#D8CEB8]',
    dot: 'bg-[#D96B27]',
  },
  mint: {
    tab: 'bg-[#E6F2F0] text-[#2E6F65] border-[#B8D8D2]',
    body: 'bg-[#FFFDF9] border-[#D8CEB8]',
    dot: 'bg-[#2E6F65]',
  },
  peach: {
    tab: 'bg-[#FDECE2] text-[#9A3412] border-[#E8C5B0]',
    body: 'bg-[#FFFDF9] border-[#D8CEB8]',
    dot: 'bg-[#D96B27]',
  },
  blush: {
    tab: 'bg-[#F9DCE5] text-[#831843] border-[#E5B8C7]',
    body: 'bg-[#FFFDF9] border-[#D8CEB8]',
    dot: 'bg-[#D96EAB]',
  },
};

export default function ArchivalFolder({
  tabLabel = 'OVERVIEW',
  tabCode,
  tone = 'ivory',
  stacked = false,
  className = '',
  bodyClassName = 'p-6 sm:p-7',
  children,
}) {
  const theme = TAB_THEME[tone] || TAB_THEME.ivory;

  return (
    <div className={`relative ${className}`}>
      {stacked && (
        <div
          aria-hidden="true"
          className="absolute inset-x-1.5 top-8 -bottom-1.5 bg-[#F3EDE2] border border-[#D8CEB8] rounded-xs pointer-events-none"
        />
      )}

      <div className="relative z-20 flex items-end justify-between pr-3">
        <div
          className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-t-sm border border-b-0 -mb-px ${theme.tab}`}
        >
          <span className={`w-1.5 h-1.5 rounded-xs shrink-0 ${theme.dot}`} />
          <span className="type-meta font-semibold leading-none">{tabLabel}</span>
        </div>

        {tabCode && (
          <span className="type-meta text-[#57534E]/80 pb-1">{tabCode}</span>
        )}
      </div>

      <div
        className={`relative z-10 rounded-b-sm rounded-tr-sm border stationery-shadow ${theme.body} ${bodyClassName}`}
      >
        {children}
      </div>
    </div>
  );
}
