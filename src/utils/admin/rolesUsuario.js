const INFO_ROLES = {
  admin: { etiqueta: 'Administrador', badge: 'Admin', variant: 'dark' },
  vendedor: { etiqueta: 'Vendedor', badge: 'Vendedor', variant: 'primary' },
  cliente: { etiqueta: 'Cliente', badge: 'Cliente', variant: 'secondary' },
}

export const etiquetaRol = (rol) => INFO_ROLES[rol]?.etiqueta ?? rol

export const badgeRol = (rol) => INFO_ROLES[rol] ?? { badge: rol, variant: 'secondary' }