interface QuantitySelectorProps {
  value: number
  max: number
  onChange: (cantidad: number) => void
  disabled?: boolean
}

// Botones − y + para elegir la cantidad, entre 1 y max.
function QuantitySelector({ value, max, onChange, disabled = false }: QuantitySelectorProps) {
  const botonClass =
    'flex h-11 w-11 items-center justify-center rounded-full text-lg font-semibold hover:bg-nav-pill disabled:cursor-not-allowed disabled:opacity-40'

  return (
    <div>
      <p id="cantidad-label" className="mb-2 text-sm font-semibold">Cantidad</p>
      <div className="flex items-center gap-3">
        <div
          role="group"
          aria-labelledby="cantidad-label"
          className="flex items-center rounded-full border border-borders bg-card-bg"
        >
          <button
            type="button"
            aria-label="Quitar una unidad"
            onClick={() => onChange(value - 1)}
            disabled={disabled || value <= 1}
            className={botonClass}
          >
            −
          </button>
          <span aria-live="polite" className="w-8 text-center font-semibold">
            {value}
          </span>
          <button
            type="button"
            aria-label="Agregar una unidad"
            onClick={() => onChange(value + 1)}
            disabled={disabled || value >= max}
            className={botonClass}
          >
            +
          </button>
        </div>
        {!disabled && <span className="text-sm text-secondary-color">Máximo {max}</span>}
      </div>
    </div>
  )
}

export default QuantitySelector
