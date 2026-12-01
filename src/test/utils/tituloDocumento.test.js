import { describe, expect, test } from 'vitest'
import { formarTituloDocumento, tituloDesdeRuta } from '../../utils/tituloDocumento'

describe('tituloDocumento', () => {
  test('arma el título con la marca del sitio', () => {
    expect(formarTituloDocumento('Catálogo')).toBe('Catálogo - Pastelería 1000 Sabores')
  })

  test('resuelve títulos por ruta', () => {
    expect(tituloDesdeRuta('/')).toBe('Inicio')
    expect(tituloDesdeRuta('/productos')).toBe('Catálogo')
    expect(tituloDesdeRuta('/admin/productos/PG001/editar')).toBe('Editar producto')
    expect(tituloDesdeRuta('/producto/TC001')).toBe('Producto')
    expect(tituloDesdeRuta('/ruta-inexistente')).toBe('Página no encontrada')
  })
})