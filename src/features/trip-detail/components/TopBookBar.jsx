
import QuickBookButton from './QuickBookButton'

/** Signed-in view: a slim bar that stays under the app header, so Reserve is always one tap away. */
const TopBookBar = ({ title, priceLabel, label, onBook, spin = true }) => (
  <div className="sticky top-[57px] z-20 border-b border-line bg-white sm:top-[65px]">
    <div className="mx-auto flex h-14 max-w-[1680px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8 2xl:px-12">
      <div className="min-w-0">
        <p className="user-text truncate text-[15px] font-semibold leading-tight text-ink">{title}</p>
        {priceLabel && <p className="truncate text-[12px] text-ink-muted">{priceLabel}</p>}
      </div>
      <QuickBookButton label={label} onBook={onBook} spin={spin} />
    </div>
  </div>
)

export default TopBookBar
