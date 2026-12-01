import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { formarTituloDocumento, tituloDesdeRuta } from '../utils/tituloDocumento'

/** Actualiza la pestaña del navegador. `seccion` opcional pisa el título inferido por la ruta. */
export function useTituloDocumento(seccion) {
  const { pathname } = useLocation()

  useEffect(() => {
    const texto = seccion ?? tituloDesdeRuta(pathname)
    document.title = formarTituloDocumento(texto)
  }, [pathname, seccion])
}