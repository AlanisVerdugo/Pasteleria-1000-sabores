import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Table, Form, Badge, Alert } from 'react-bootstrap'
import { usuariosService, ordenesService } from '../../services'
import { calcularEdad, diasParaCumpleanos, tortaCanjeadaEsteAnio } from '../../utils/descuentos'
import { CODIGO_FELICES } from '../../utils/constantes'
import { useAuth } from '../../context/AuthContext'
import { useListado } from '../../hooks/useListado'
import EncabezadoAdmin from '../../components/admin/EncabezadoAdmin'
import { badgeRol } from '../../utils/admin/rolesUsuario'
import ModalConfirmar from '../../components/admin/ModalConfirmar'
import AvatarUsuario from '../../components/admin/AvatarUsuario'

// Junta usuarios y órdenes para saber quién ya canjeó la torta de cumpleaños este año
const cargarUsuarios = async () => {
  const [usuarios, ordenes] = await Promise.all([usuariosService.listar(), ordenesService.listar()])
  return usuarios.map((u) => ({ ...u, tortaCanjeada: tortaCanjeadaEsteAnio(ordenes, u.id) }))
}

const beneficiosDe = (u) => {
  const lista = []
  if (u.fechaNacimiento && calcularEdad(u.fechaNacimiento) > 50) lista.push('50% mayor de 50')
  if (u.codigoDescuento === CODIGO_FELICES) lista.push('10% FELICES50')
  if (u.esDuoc) lista.push('Torta cumpleaños')
  return lista
}

// Listar usuarios. usuariosService nunca devuelve el password (sinPassword).
// El admin NO se puede eliminar a sí mismo: se compara con useAuth().usuario.id
function UsuariosLista() {
  const { usuario: yo } = useAuth()
  const { datos: usuarios, cargando, error, recargar } = useListado(cargarUsuarios)
  const location = useLocation()
  const [texto, setTexto] = useState('')
  const [rol, setRol] = useState('')
  const [aEliminar, setAEliminar] = useState(null)
  const [mensaje, setMensaje] = useState(location.state?.mensaje ?? '')
  const [errorAccion, setErrorAccion] = useState('')

  if (cargando) return <p>Cargando usuarios...</p>
  if (error) return <Alert variant="danger">{error}</Alert>

  const busqueda = texto.trim().toLowerCase()
  const visibles = usuarios.filter((u) =>
    `${u.nombre} ${u.apellidos} ${u.email}`.toLowerCase().includes(busqueda) && (!rol || u.rol === rol)
  )

  const eliminar = async () => {
    try {
      await usuariosService.eliminar(aEliminar.id)
      setMensaje(`Se eliminó a ${aEliminar.nombre} ${aEliminar.apellidos}`)
      setErrorAccion('')
      recargar()
    } catch (err) {
      setErrorAccion(err.message)
    }
    setAEliminar(null)
  }

  return (
    <>
      <EncabezadoAdmin titulo="Usuarios" subtitulo={`${usuarios.length} usuarios registrados`}>
        <Link to="/admin/usuarios/nuevo" className="adm-btn-primario">
          <i className="bi bi-person-plus" aria-hidden="true"></i> Nuevo usuario
        </Link>
      </EncabezadoAdmin>

      {mensaje && <Alert variant="success" onClose={() => setMensaje('')} dismissible>{mensaje}</Alert>}
      {errorAccion && <Alert variant="danger">{errorAccion}</Alert>}

      <div className="adm-caja">
        <div className="row g-2 mb-3">
          <div className="col-md-8">
            <Form.Control type="search" placeholder="Buscar por nombre o correo..." aria-label="Buscar usuario"
              value={texto} onChange={(e) => setTexto(e.target.value)} />
          </div>
          <div className="col-md-4">
            <Form.Select aria-label="Filtrar por rol" value={rol} onChange={(e) => setRol(e.target.value)}>
              <option value="">Todos los roles</option>
              <option value="cliente">Clientes</option>
              <option value="admin">Administradores</option>
              <option value="vendedor">Vendedores</option>
            </Form.Select>
          </div>
        </div>

        {visibles.length === 0 ? (
          <p className="mb-0">No hay usuarios que coincidan.</p>
        ) : (
          <Table responsive hover className="adm-tabla align-middle mb-0">
            <thead>
              <tr>
                <th aria-label="Foto" className="adm-tabla-col-foto" />
                <th>ID</th><th>Nombre</th><th>Correo</th><th>RUN</th><th>Rol</th><th>Tipo</th><th>Edad</th>
                <th>Beneficios</th><th>Cumpleaños</th><th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {visibles.map((u) => {
                const soyYo = u.id === yo?.id
                const dias = diasParaCumpleanos(u.fechaNacimiento)
                const beneficios = beneficiosDe(u)
                const { badge, variant } = badgeRol(u.rol)
                return (
                  <tr key={u.id} data-testid="fila-usuario">
                    <td className="adm-tabla-col-foto"><AvatarUsuario usuario={u} /></td>
                    <td>{u.id}</td>
                    <td>{u.nombre} {u.apellidos} {soyYo && <Badge bg="info">Tú</Badge>}</td>
                    <td>{u.email}</td>
                    <td>{u.run}</td>
                    <td><Badge bg={variant}>{badge}</Badge></td>
                    <td>{u.esDuoc ? <Badge bg="warning" text="dark">Duoc UC</Badge> : 'Normal'}</td>
                    <td>{u.fechaNacimiento ? calcularEdad(u.fechaNacimiento) : '—'}</td>
                    <td>{beneficios.length > 0 ? beneficios.map((b) => <Badge key={b} bg="light" text="dark" className="me-1">{b}</Badge>) : '—'}</td>
                    <td className="text-nowrap">
                      {dias === null ? '—' : dias === 0 ? <Badge bg="danger">¡Hoy!</Badge> : `en ${dias} días`}
                      {u.esDuoc && (
                        <div className="small text-muted">{u.tortaCanjeada ? 'Torta canjeada este año' : 'Torta disponible'}</div>
                      )}
                    </td>
                    <td className="text-nowrap">
                      <Link to={`/admin/usuarios/${u.id}`} className="btn btn-sm btn-outline-secondary me-1"
                        aria-label={`Ver ${u.nombre}`}><i className="bi bi-eye"></i></Link>
                      <Link to={`/admin/usuarios/${u.id}/editar`} className="btn btn-sm btn-outline-primary me-1"
                        aria-label={`Editar ${u.nombre}`}><i className="bi bi-pencil"></i></Link>
                      <Link to={`/admin/usuarios/${u.id}/compras`} className="btn btn-sm btn-outline-secondary me-1"
                        aria-label={`Compras de ${u.nombre}`}><i className="bi bi-bag"></i></Link>
                      <button type="button" className="btn btn-sm btn-outline-danger" aria-label={`Eliminar ${u.nombre}`}
                        disabled={soyYo} title={soyYo ? 'No puedes eliminarte a ti mismo' : undefined}
                        onClick={() => setAEliminar(u)}>
                        <i className="bi bi-trash"></i>
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </Table>
        )}
      </div>

      <ModalConfirmar
        mostrar={Boolean(aEliminar)}
        titulo="Eliminar usuario"
        mensaje={`¿Seguro que quieres eliminar a ${aEliminar?.nombre} ${aEliminar?.apellidos}?`}
        onConfirmar={eliminar}
        onCancelar={() => setAEliminar(null)}
      />
    </>
  )
}

export default UsuariosLista
