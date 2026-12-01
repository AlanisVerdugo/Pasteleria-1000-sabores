import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { Table, Form, Badge, Alert } from 'react-bootstrap'
import { productosService, categoriasService } from '../../services'
import { useListado } from '../../hooks/useListado'
import { formatearPrecio } from '../../utils/formato'
import { STOCK_CRITICO } from '../../utils/constantes'
import EncabezadoAdmin from '../../components/admin/EncabezadoAdmin'
import ModalConfirmar from '../../components/admin/ModalConfirmar'

const tieneVentasRegistradas = (mensaje) => /ventas registradas/i.test(mensaje ?? '')

/** Cuerpo PUT alineado con ProductoRequest (desactivar sin ir al editor). */
function productoParaApi(p) {
  return {
    codigo: p.codigo,
    nombre: p.nombre,
    descripcion: p.descripcion ?? '',
    categoriaId: p.categoriaId,
    precio: p.precio,
    stock: p.stock,
    oferta: p.oferta ?? 0,
    destacado: p.destacado ?? false,
    activo: false,
    forma: p.forma ?? null,
    permiteMensaje: p.permiteMensaje ?? false,
    imagen: p.imagen,
    tamanos: p.tamanos ?? [],
  }
}

async function cargarProductos() {
  const [productos, categorias] = await Promise.all([productosService.listarTodos(), categoriasService.listar()])
  return { productos, categorias }
}

// Badge del stock: rojo si es crítico (D2), "Agotado" si es 0
function BadgeStock({ stock }) {
  if (stock === 0) return <Badge bg="dark">Agotado</Badge>
  if (stock < STOCK_CRITICO) return <Badge bg="danger">{stock}</Badge>
  return <Badge bg="success">{stock}</Badge>
}

// Listar productos (admin): búsqueda, filtro por categoría y eliminar con Modal
function ProductosLista() {
  const { esAdmin } = useAuth()
  const { datos, cargando, error, recargar } = useListado(cargarProductos, null)
  const location = useLocation()
  const [texto, setTexto] = useState('')
  const [categoriaId, setCategoriaId] = useState('')
  const [aEliminar, setAEliminar] = useState(null) // producto elegido para eliminar (abre el Modal)
  const [aDesactivar, setADesactivar] = useState(null) // ventas impedían borrar: ofrecer desactivar
  const [mensaje, setMensaje] = useState(location.state?.mensaje ?? '')
  const [errorAccion, setErrorAccion] = useState('')

  if (cargando) return <p>Cargando productos...</p>
  if (error) return <Alert variant="danger">{error}</Alert>

  const nombreCategoria = (id) => datos.categorias.find((c) => c.id === id)?.nombre ?? 'Sin categoría'
  const busqueda = texto.trim().toLowerCase()
  // filter encadenado: texto (nombre o código) + categoría
  const visibles = datos.productos.filter((p) =>
    (p.nombre.toLowerCase().includes(busqueda) || p.codigo.toLowerCase().includes(busqueda)) &&
    (!categoriaId || p.categoriaId === Number(categoriaId))
  )

  const eliminar = async () => {
    const producto = aEliminar
    setAEliminar(null)
    try {
      await productosService.eliminar(producto.codigo)
      setMensaje(`Se eliminó "${producto.nombre}"`)
      setErrorAccion('')
      recargar()
    } catch (err) {
      if (tieneVentasRegistradas(err.message)) {
        setADesactivar(producto)
        setErrorAccion('')
      } else {
        setErrorAccion(err.message)
      }
    }
  }

  const desactivar = async () => {
    const producto = aDesactivar
    setADesactivar(null)
    try {
      await productosService.actualizar(producto.codigo, productoParaApi(producto))
      setMensaje(
        `"${producto.nombre}" se desactivó: ya no se vende en la tienda, pero se mantiene en el historial de ventas.`,
      )
      setErrorAccion('')
      recargar()
    } catch (err) {
      setErrorAccion(err.message)
    }
  }

  return (
    <>
      <EncabezadoAdmin titulo="Productos" subtitulo={`${datos.productos.length} productos en total`}>
        {esAdmin && (
          <>
            <Link to="/admin/productos/criticos" className="adm-btn-secundario">
              <i className="bi bi-exclamation-triangle" aria-hidden="true"></i> Críticos
            </Link>
            <Link to="/admin/productos/nuevo" className="adm-btn-primario">
              <i className="bi bi-plus-lg" aria-hidden="true"></i> Nuevo producto
            </Link>
          </>
        )}
      </EncabezadoAdmin>

      {mensaje && <Alert variant="success" onClose={() => setMensaje('')} dismissible>{mensaje}</Alert>}
      {errorAccion && <Alert variant="danger">{errorAccion}</Alert>}

      <section className="adm-filtros" aria-labelledby="titulo-filtros-productos">
        <div className="adm-filtros-cabecera">
          <h2 id="titulo-filtros-productos" className="adm-filtros-titulo">
            <i className="bi bi-sliders" aria-hidden="true"></i> Filtrar productos
          </h2>
          {(texto || categoriaId) && (
            <button type="button" className="adm-filtro-limpiar" onClick={() => { setTexto(''); setCategoriaId('') }}>
              <i className="bi bi-x-lg" aria-hidden="true"></i> Limpiar
            </button>
          )}
        </div>
        <div className="row g-3 align-items-end">
          <div className="col-md-7">
            <Form.Label htmlFor="filtro-buscar-producto" className="adm-filtro-etiqueta">Buscar</Form.Label>
            <div className="adm-filtro-campo">
              <i className="bi bi-search adm-filtro-icono" aria-hidden="true"></i>
              <Form.Control
                id="filtro-buscar-producto"
                type="search"
                className="adm-filtro-input"
                placeholder="Nombre o código (ej. TC001)…"
                aria-label="Buscar producto"
                value={texto}
                onChange={(e) => setTexto(e.target.value)}
              />
            </div>
          </div>
          <div className="col-md-5">
            <Form.Label htmlFor="filtro-categoria-producto" className="adm-filtro-etiqueta">Categoría</Form.Label>
            <div className="adm-filtro-campo">
              <i className="bi bi-tag adm-filtro-icono" aria-hidden="true"></i>
              <Form.Select
                id="filtro-categoria-producto"
                className="adm-filtro-select"
                aria-label="Filtrar por categoría"
                value={categoriaId}
                onChange={(e) => setCategoriaId(e.target.value)}
              >
                <option value="">Todas las categorías</option>
                {datos.categorias.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
              </Form.Select>
            </div>
          </div>
        </div>
        <p className="adm-filtros-resumen mb-0">
          Mostrando <strong>{visibles.length}</strong> de {datos.productos.length} productos
        </p>
      </section>

      <div className="adm-caja">
        {visibles.length === 0 ? (
          <p className="mb-0">No hay productos que coincidan con la búsqueda.</p>
        ) : (
          <Table responsive hover className="adm-tabla align-middle mb-0">
            <thead>
              <tr>
                <th></th><th>Código</th><th>Nombre</th><th>Categoría</th><th>Precio</th>
                <th>Oferta</th><th>Stock</th><th>Estado</th><th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {visibles.map((p) => (
                <tr key={p.codigo} data-testid="fila-producto">
                  <td><img src={p.imagen} alt={p.nombre} /></td>
                  <td>{p.codigo}</td>
                  <td>{p.nombre}</td>
                  <td>{nombreCategoria(p.categoriaId)}</td>
                  <td>{formatearPrecio(p.precio)}</td>
                  <td>{p.oferta > 0 ? `${p.oferta}%` : '—'}</td>
                  <td><BadgeStock stock={p.stock} /></td>
                  <td>{p.activo ? <Badge bg="success">Activo</Badge> : <Badge bg="secondary">Inactivo</Badge>}</td>
                  <td className="text-nowrap">
                    <Link to={`/admin/productos/${p.codigo}`} className="btn btn-sm btn-outline-secondary me-1"
                      aria-label={`Ver ${p.nombre}`}><i className="bi bi-eye"></i></Link>
                    {esAdmin && (
                      <>
                        <Link to={`/admin/productos/${p.codigo}/editar`} className="btn btn-sm btn-outline-primary me-1"
                          aria-label={`Editar ${p.nombre}`}><i className="bi bi-pencil"></i></Link>
                        <button
                          type="button"
                          className={`btn btn-sm ${p.activo ? 'btn-outline-danger' : 'btn-outline-secondary'}`}
                          aria-label={p.activo ? `Eliminar ${p.nombre}` : `${p.nombre}: ya está desactivado`}
                          title={p.activo ? undefined : 'Este producto ya está desactivado'}
                          disabled={!p.activo}
                          onClick={() => setAEliminar(p)}
                        >
                          <i className="bi bi-trash"></i>
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </div>

      <ModalConfirmar
        mostrar={Boolean(aEliminar)}
        titulo="Eliminar producto"
        mensaje={`¿Seguro que quieres eliminar "${aEliminar?.nombre}"? Esta acción no se puede deshacer.`}
        onConfirmar={eliminar}
        onCancelar={() => setAEliminar(null)}
      />

      <ModalConfirmar
        mostrar={Boolean(aDesactivar)}
        titulo="No se puede eliminar"
        mensaje={
          `"${aDesactivar?.nombre}" tiene ventas registradas y no puede borrarse del sistema. `
          + '¿Quieres desactivarlo para que deje de mostrarse en la tienda? '
          + 'Seguirá apareciendo en boletas y reportes anteriores.'
        }
        textoConfirmar="Desactivar producto"
        variantConfirmar="warning"
        onConfirmar={desactivar}
        onCancelar={() => setADesactivar(null)}
      />
    </>
  )
}

export default ProductosLista
