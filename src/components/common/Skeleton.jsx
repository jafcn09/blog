import './skeleton.css'

const Skeleton = ({ bloques = 3, forma = 'tarjetas', titulares = 1 }) => (
  <div className={`skeleton skeleton--${forma}`} aria-hidden="true">
    {Array.from({ length: titulares }, (_, i) => (
      <span key={i} className="skeleton__linea skeleton__linea--titulo" />
    ))}

    <span className="skeleton__linea skeleton__linea--entradilla" />

    {bloques > 0 && (
      <div className={`skeleton__cuerpo skeleton__cuerpo--${forma}`}>
        {Array.from({ length: bloques }, (_, i) => (
          <span key={i} className="skeleton__bloque" style={{ animationDelay: `${i * 60}ms` }} />
        ))}
      </div>
    )}
  </div>
)

export default Skeleton
