import { matchPath } from 'react-router-dom'

export const MARCA_SITIO = 'Pastelería 1000 Sabores'

export function formarTituloDocumento(seccion) {
  return `${seccion} - ${MARCA_SITIO}`
}

/** Orden: rutas más específicas primero. */
const TITULOS_POR_RUTA = [
  { path: '/admin/productos/nuevo', titulo: 'Nuevo producto' },
  { path: '/admin/productos/criticos', titulo: 'Productos críticos' },
  { path: '/admin/productos/:codigo/editar', titulo: 'Editar producto' },
  { path: '/admin/productos/:codigo', titulo: 'Producto' },
  { path: '/admin/categorias/nueva', titulo: 'Nueva categoría' },
  { path: '/admin/categorias/:id/editar', titulo: 'Editar categoría' },
  { path: '/admin/usuarios/nuevo', titulo: 'Nuevo usuario' },
  { path: '/admin/usuarios/:id/editar', titulo: 'Editar usuario' },
  { path: '/admin/usuarios/:id/compras', titulo: 'Historial de compras' },
  { path: '/admin/usuarios/:id', titulo: 'Usuario' },
  { path: '/admin/ordenes/:id', titulo: 'Detalle de orden' },
  { path: '/admin/productos', titulo: 'Productos' },
  { path: '/admin/categorias', titulo: 'Categorías' },
  { path: '/admin/usuarios', titulo: 'Usuarios' },
  { path: '/admin/ordenes', titulo: 'Órdenes y boletas' },
  { path: '/admin/reportes', titulo: 'Reportes' },
  { path: '/admin/mensajes', titulo: 'Mensajes' },
  { path: '/admin/perfil', titulo: 'Perfil' },
  { path: '/admin', titulo: 'Dashboard' },
  { path: '/pago/exito/:ordenId', titulo: 'Pago exitoso' },
  { path: '/pago/error', titulo: 'Pago rechazado' },
  { path: '/producto/:codigo', titulo: 'Producto' },
  { path: '/categorias/:id', titulo: 'Categoría' },
  { path: '/blog/:id', titulo: 'Blog' },
  { path: '/productos', titulo: 'Catálogo' },
  { path: '/categorias', titulo: 'Categorías' },
  { path: '/ofertas', titulo: 'Ofertas' },
  { path: '/carrito', titulo: 'Mi carrito' },
  { path: '/checkout', titulo: 'Checkout' },
  { path: '/login', titulo: 'Iniciar sesión' },
  { path: '/registro', titulo: 'Registro' },
  { path: '/perfil', titulo: 'Mi perfil' },
  { path: '/mis-pedidos', titulo: 'Mis pedidos' },
  { path: '/nosotros', titulo: 'Nosotros' },
  { path: '/blog', titulo: 'Blog' },
  { path: '/contacto', titulo: 'Contacto' },
  { path: '/despacho', titulo: 'Despacho' },
  { path: '/preguntas-frecuentes', titulo: 'Preguntas frecuentes' },
  { path: '/terminos', titulo: 'Términos y condiciones' },
  { path: '/', titulo: 'Inicio' },
]

export function tituloDesdeRuta(pathname) {
  for (const { path, titulo } of TITULOS_POR_RUTA) {
    if (matchPath({ path, end: true }, pathname)) return titulo
  }
  return 'Página no encontrada'
}