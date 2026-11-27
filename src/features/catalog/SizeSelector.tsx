interface SizeSelectorProps {
  tallas: string[]
  selected: string
  onSelect: (talla: string) => void
  disabled?: boolean
}

// Tallas como píldoras. La elegida va resaltada en verde.
function SizeSelector({ tallas, selected, onSelect, disabled = false }: SizeSelectorProps) {
  return (
    <fieldset disabled={disabled}>
      <legend className="mb-2 text-sm font-semibold">Talla</legend>
      <div className="flex flex-wrap gap-2">
        {tallas.map((talla) => {
          const elegida = talla === selected
          return (
            <button
              key={talla}
              type="button"
              aria-pressed={elegida}
              onClick={() => onSelect(talla)}
              className={
                'min-w-12 rounded-full border px-4 py-2 text-sm font-semibold transition ' +
                (elegida
                  ? 'border-verde bg-verde text-main-bg'
                  : 'border-borders bg-card-bg hover:border-verde') +
                ' disabled:cursor-not-allowed disabled:opacity-50'
              }
            >
              {talla}
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}

export default SizeSelector
