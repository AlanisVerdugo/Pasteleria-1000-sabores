// Avatar de usuario: miniatura en tablas o grande en fichas de detalle.
function AvatarUsuario({ usuario, variant = 'tabla' }) {
  const alt = `Foto de ${usuario.nombre} ${usuario.apellidos}`
  const claseBase = variant === 'detalle' ? 'adm-avatar-detalle' : 'adm-tabla-avatar'
  if (usuario.foto) {
    return <img src={usuario.foto} alt={alt} className={claseBase} />
  }
  const inicial = usuario.nombre?.charAt(0).toUpperCase() || '?'
  return (
    <span className={`${claseBase} adm-tabla-avatar-inicial`} title={alt} aria-label={alt}>
      {inicial}
    </span>
  )
}

export default AvatarUsuario