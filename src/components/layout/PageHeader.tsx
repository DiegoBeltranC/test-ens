interface PageHeaderProps {
  isBellActive: boolean;
  onBellClick: () => void;
  actionCount: number;
}

export function PageHeader({ isBellActive, onBellClick, actionCount }: PageHeaderProps) {
  return (
    <header className="bg-white border-b border-[#DDD9D2] py-[18px] px-7 shrink-0">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-[-0.02em] flex items-center gap-2.5">
            <span className="inline-block w-[26px] h-[3px] bg-[#77858B] rounded-sm" />
            Inbox
          </h1>
          <div className="text-[13px] text-[#6B6560] mt-1">
            Email &amp; text with your leads and clients
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative w-[220px]">
            <svg
              className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#9B9590] w-[15px] h-[15px]"
              fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              placeholder="Search people & messages"
              className="w-full py-2 px-3 pl-8 border border-[#DDD9D2] rounded-lg font-[Manrope] text-[13px] bg-white outline-none transition-all duration-200 focus:border-[#77858B] focus:shadow-[0_0_0_2px_rgba(119,133,139,0.15)]"
            />
          </div>
          <div
            className={`relative w-[38px] h-[38px] rounded-[9px] border bg-white flex items-center justify-center cursor-pointer transition-all duration-150 ${
              isBellActive
                ? 'border-[#77858B] bg-[rgba(119,133,139,0.10)] text-[#4A5C63]'
                : 'border-[#DDD9D2] text-[#59585A] hover:border-[#77858B] hover:text-[#1E1E1E]'
            }`}
            onClick={onBellClick}
            title="Notifications"
          >
            <svg
              className="w-[18px] h-[18px]"
              fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
            >
              <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 01-3.46 0" />
            </svg>
            {actionCount > 0 && (
              <span className="absolute top-1.5 right-[7px] min-w-4 h-4 px-1 rounded-lg bg-[#FF7000] text-white text-[9px] font-extrabold flex items-center justify-center border-2 border-white">
                {actionCount}
              </span>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
