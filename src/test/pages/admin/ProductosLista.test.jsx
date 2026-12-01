import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ProductosLista from '../../../pages/admin/ProductosLista'
import { renderConProviders, ADMIN } from '../../utils'
import { productosService } from '../../../services'
import { agregarVendedor } from '../../falso/vendedor'

afterEach(() => vi.restoreAllMocks())

describe('ProductosLista', () => {
  test('lista todos los productos con su categoría y stock', async () => {
    renderConProviders(<ProductosLista />, { usuario: ADMIN })
    const filas = await screen.findAllByTestId('fila-producto')
    expect(filas).toHaveLength(16)
    const tc001 = filas.find((f) => f.textContent.includes('TC001'))
    expect(within(tc001).getByText('Tortas Cuadradas')).toBeInTheDocument()
    expect(within(tc001).getByText('$45.000')).toBeInTheDocument()
    const pt002 = filas.find((f) => f.textContent.includes('PT002'))
    expect(within(pt002).getByText('Agotado')).toBeInTheDocument()
  })

  test('la búsqueda filtra por nombre o código', async () => {
    const user = userEvent.setup()
    renderConProviders(<ProductosLista />, { usuario: ADMIN })
    await screen.findAllByTestId('fila-producto')
    await user.type(screen.getByLabelText('Buscar producto'), 'vegana')
    expect(screen.getAllByTestId('fila-producto')).toHaveLength(2)
    await user.clear(screen.getByLabelText('Buscar producto'))
    await user.type(screen.getByLabelText('Buscar producto'), 'zzz')
    expect(screen.getByText('No hay productos que coincidan con la búsqueda.')).toBeInTheDocument()
  })

  test('el filtro de categoría deja solo esa categoría', async () => {
    const user = userEvent.setup()
    renderConProviders(<ProductosLista />, { usuario: ADMIN })
    await screen.findAllByTestId('fila-producto')
    await user.selectOptions(screen.getByLabelText('Filtrar por categoría'), '8')
    expect(screen.getAllByTestId('fila-producto')).toHaveLength(2)
  })

  test('eliminar pide confirmación y saca el producto de la lista', async () => {
    const user = userEvent.setup()
    renderConProviders(<ProductosLista />, { usuario: ADMIN })
    await screen.findAllByTestId('fila-producto')
    await user.click(screen.getByRole('button', { name: 'Eliminar Pan Sin Gluten' }))
    expect(screen.getByText(/¿Seguro que quieres eliminar "Pan Sin Gluten"\?/)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Eliminar' }))

    expect(await screen.findByText('Se eliminó "Pan Sin Gluten"')).toBeInTheDocument()
    expect(screen.getAllByTestId('fila-producto')).toHaveLength(15)
  })

  test('cancelar el modal no elimina nada', async () => {
    const espia = vi.spyOn(productosService, 'eliminar')
    const user = userEvent.setup()
    renderConProviders(<ProductosLista />, { usuario: ADMIN })
    await screen.findAllByTestId('fila-producto')
    await user.click(screen.getByRole('button', { name: 'Eliminar Pan Sin Gluten' }))
    await user.click(screen.getByRole('button', { name: 'Cancelar' }))
    expect(espia).not.toHaveBeenCalled()
  })

  test('si el service falla al cargar, muestra el error', async () => {
    vi.spyOn(productosService, 'listarTodos').mockRejectedValue(new Error('No se pudo cargar'))
    renderConProviders(<ProductosLista />, { usuario: ADMIN })
    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo cargar')
  })

  test('si tiene ventas, ofrece desactivar en lugar de borrar', async () => {
    const user = userEvent.setup()
    renderConProviders(<ProductosLista />, { usuario: ADMIN })
    const filas = await screen.findAllByTestId('fila-producto')
    const tc001 = filas.find((f) => f.textContent.includes('TC001'))
    await user.click(within(tc001).getByRole('button', { name: /Eliminar Torta Cuadrada de Chocolate/ }))
    await user.click(screen.getByRole('button', { name: 'Eliminar' }))

    expect(await screen.findByText(/tiene ventas registradas/)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Desactivar producto' }))

    expect(await screen.findByText(/se desactivó/i)).toBeInTheDocument()
    const actualizada = (await screen.findAllByTestId('fila-producto'))
      .find((f) => f.textContent.includes('TC001'))
    expect(within(actualizada).getByText('Inactivo')).toBeInTheDocument()
    expect(screen.getAllByTestId('fila-producto')).toHaveLength(16)
    const btnEliminar = within(actualizada).getByRole('button', { name: /ya está desactivado/i })
    expect(btnEliminar).toBeDisabled()
    expect(btnEliminar).toHaveAttribute('title', 'Este producto ya está desactivado')
  })

  test('si eliminar falla, muestra el error', async () => {
    vi.spyOn(productosService, 'eliminar').mockRejectedValue(new Error('No encontrado'))
    const user = userEvent.setup()
    renderConProviders(<ProductosLista />, { usuario: ADMIN })
    await screen.findAllByTestId('fila-producto')
    await user.click(screen.getByRole('button', { name: 'Eliminar Pan Sin Gluten' }))
    await user.click(screen.getByRole('button', { name: 'Eliminar' }))
    expect(await screen.findByText('No encontrado')).toBeInTheDocument()
  })

  test('el vendedor ve la lista y puede abrir el detalle, pero sin botones de crear, editar ni eliminar', async () => {
    const vendedor = agregarVendedor()
    renderConProviders(<ProductosLista />, { usuario: vendedor })
    expect(await screen.findAllByTestId('fila-producto')).toHaveLength(16)
    expect(screen.getByRole('link', { name: 'Ver Pan Sin Gluten' })).toHaveAttribute('href', '/admin/productos/PG002')
    expect(screen.queryByRole('link', { name: /Nuevo producto/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /Críticos/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /^Editar / })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^Eliminar / })).not.toBeInTheDocument()
  })
})
