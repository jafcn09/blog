import Skeleton from './Skeleton'
import { useSkeleton } from './useSkeleton'

const Section = ({
  etiqueta: Etiqueta = 'section',
  id,
  className,
  forma,
  bloques,
  titulares,
  children,
}) => {
  const { ref, cargando } = useSkeleton()

  return (
    <Etiqueta id={id} className={className} ref={ref} aria-busy={cargando}>
      {cargando ? (
        <div className="container">
          <Skeleton forma={forma} bloques={bloques} titulares={titulares} />
        </div>
      ) : (
        children
      )}
    </Etiqueta>
  )
}

export default Section
