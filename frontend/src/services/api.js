const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

async function request(endpoint, options = {}) {
    const response = await fetch(`${API_URL}${endpoint}`, {
        headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
        ...options
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(data.error || `Error HTTP ${response.status}`);
    }
    return data;
}

export const api = {
    // Libros
    getLibros: () => request('/libros'),
    createLibro: (payload) => request('/libros', { method: 'POST', body: JSON.stringify(payload) }),
    updateLibro: (id, payload) => request(`/libros/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
    deleteLibro: (id) => request(`/libros/${id}`, { method: 'DELETE' }),

    // Usuarios
    getUsuarios: () => request('/usuarios'),
    createUsuario: (payload) => request('/usuarios', { method: 'POST', body: JSON.stringify(payload) }),
    updateUsuario: (id, payload) => request(`/usuarios/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
    deleteUsuario: (id) => request(`/usuarios/${id}`, { method: 'DELETE' }),

    // Préstamos
    getPrestamos: () => request('/prestamos'),
    createPrestamo: (payload) => request('/prestamos', { method: 'POST', body: JSON.stringify(payload) }),
    devolverPrestamo: (id, fecha_devolucion_real) =>
        request(`/prestamos/${id}/devolver`, {
            method: 'PATCH',
            body: JSON.stringify(fecha_devolucion_real ? { fecha_devolucion_real } : {})
        }),
    deletePrestamo: (id) => request(`/prestamos/${id}`, { method: 'DELETE' })
};