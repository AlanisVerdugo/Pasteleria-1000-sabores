import { useEffect, useState } from 'react'
import { categoriasService } from '../services/categoriasService'

// IDs de las categorías que se muestran en el panel de filtros
const CATEGORIAS_FILTRO = [3, 4, 7, 6, 8] // Postres Individuales, Sin Azúcar, Vegana, Sin Gluten, Especiales

function FiltrosCatalogo({ categoriaId, forma, personas, puedeLimpiar, onCambiar, onLimpiar }) {
    const [categorias, setCategorias] = useState([])

    useEffect(() => {
        categoriasService.listar().then(setCategorias)
    }, [])

    const categoriasAMostrar = categorias.filter((c) => CATEGORIAS_FILTRO.includes(c.id))
    return (
        <aside className="catalogo-filtros" aria-labelledby="catalogo-filtros-titulo">
            <div className="catalogo-filtros-cabecera">
                <h2 id="catalogo-filtros-titulo" className="catalogo-filtros-titulo">
                    <i className="bi bi-sliders" aria-hidden="true"></i> Filtros
                </h2>
                {puedeLimpiar && (
                    <button type="button" className="catalogo-filtro-limpiar" onClick={onLimpiar}>
                        <i className="bi bi-x-lg" aria-hidden="true"></i> Limpiar
                    </button>
                )}
            </div>

            <fieldset className="catalogo-filtros-grupo">
                <p className="catalogo-filtros-leyenda">Categorías</p>
                <div className="catalogo-filtros-checks">
                    {categoriasAMostrar.map((c) => (
                        <div className="form-check catalogo-filtros-check" key={c.id}>
                            <input
                                className="form-check-input"
                                type="checkbox"
                                id={`cat${c.id}`}
                                checked={categoriaId === c.id}
                                onChange={() => onCambiar('categoriaId', categoriaId === c.id ? undefined : c.id)}
                            />
                            <label className="form-check-label" htmlFor={`cat${c.id}`}>{c.nombre}</label>
                        </div>
                    ))}
                </div>
            </fieldset>

            <fieldset className="catalogo-filtros-grupo">
                <p className="catalogo-filtros-leyenda">Forma</p>
                <div className="catalogo-filtros-chips">
                    <button
                        type="button"
                        className={`catalogo-filtro-chip ${forma === 'cuadrada' ? 'activo' : ''}`}
                        onClick={() => onCambiar('forma', forma === 'cuadrada' ? undefined : 'cuadrada')}
                    >
                        <i className="bi bi-square" aria-hidden="true"></i> Cuadrada
                    </button>
                    <button
                        type="button"
                        className={`catalogo-filtro-chip ${forma === 'circular' ? 'activo' : ''}`}
                        onClick={() => onCambiar('forma', forma === 'circular' ? undefined : 'circular')}
                    >
                        <i className="bi bi-circle" aria-hidden="true"></i> Circular
                    </button>
                </div>
            </fieldset>

            <fieldset className="catalogo-filtros-grupo catalogo-filtros-grupo-ultimo">
                <p className="catalogo-filtros-leyenda">Tamaño (personas)</p>
                <div className="catalogo-filtros-checks">
                    {[8, 15, 25].map((n) => (
                        <div className="form-check catalogo-filtros-check" key={n}>
                            <input
                                className="form-check-input"
                                type="checkbox"
                                id={`tam${n}`}
                                checked={personas === n}
                                onChange={() => onCambiar('personas', personas === n ? undefined : n)}
                            />
                            <label className="form-check-label" htmlFor={`tam${n}`}>{n} personas</label>
                        </div>
                    ))}
                </div>
            </fieldset>
        </aside>
    )
}

export default FiltrosCatalogo