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
              className={`pildora min-w-12 font-semibold ${elegida ? 'pildora-activa' : ''}`}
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
