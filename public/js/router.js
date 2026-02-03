// Router SPA (Single Page Application) para sitios estáticos - VERSIÓN CORREGIDA
class Router {
    constructor() {
        // Mapeo de rutas a archivos HTML
        this.routes = {
            '/': 'home',
            '/servicios': 'servicios',
            '/nosotros': 'nosotros',
            '/proceso': 'proceso',
            '/contacto': 'contacto',
            '/blog': 'blog'
        };
        
        this.basePath = ''; // IMPORTANTE: Para Netlify, la base es la raíz del sitio
        
        this.init();
    }
    
    init() {
        // Manejar clics en enlaces
        document.addEventListener('click', (e) => {
            if (e.target.matches('[data-link]')) {
                e.preventDefault();
                this.navigate(e.target.href || e.target.getAttribute('href'));
            }
        });
        
        // Manejar navegación del navegador (botones atrás/adelante)
        window.addEventListener('popstate', () => {
            this.loadContent();
        });
        
        // Cargar contenido inicial
        this.loadContent();
    }
    
    async navigate(url) {
        const path = new URL(url, window.location.origin).pathname;
        history.pushState({}, '', path);
        await this.loadContent();
    }
    
    async loadContent() {
        const path = window.location.pathname;
        const page = this.routes[path] || '404';
        
        try {
            // 🔥 CORRECCIÓN CLAVE: Busca archivos en la carpeta 'pages' RELATIVA
            // Si tus archivos están en /public/pages/, la ruta es './pages/'
            // Si están directamente en /public/, la ruta sería './'
            const response = await fetch(`./pages/${page}.html`);
            
            if (!response.ok) {
                throw new Error(`Página no encontrada: ${page}`);
            }
            
            const html = await response.text();
            
            // Asegúrate de que tienes un elemento con id="app" en tu index.html
            const appContainer = document.getElementById('app');
            if (appContainer) {
                appContainer.innerHTML = html;
            } else {
                console.error('Error: No se encontró el elemento con id="app"');
                document.body.innerHTML = html; // Fallback
            }
            
            // Actualizar título
            document.title = this.getPageTitle(path);
            
            // Disparar evento para scripts específicos de página
            window.dispatchEvent(new CustomEvent('pagechanged', {
                detail: { page, path }
            }));
            
        } catch (error) {
            console.error('Error cargando página:', error);
            // Intentar cargar página 404
            try {
                const response = await fetch('./pages/404.html');
                if (response.ok) {
                    const html = await response.text();
                    document.getElementById('app').innerHTML = html;
                }
            } catch (e) {
                // Fallback extremo
                document.getElementById('app').innerHTML = `
                    <h1>Error 404</h1>
                    <p>La página solicitada no existe.</p>
                    <a href="/" data-link>Volver al inicio</a>
                `;
            }
        }
    }
    
    getPageTitle(path) {
        const titles = {
            '/': 'Nexo Soluciones | Inicio',
            '/servicios': 'Nexo Soluciones | Servicios',
            '/nosotros': 'Nexo Soluciones | Nosotros',
            '/contacto': 'Nexo Soluciones | Contacto',
            '/proceso': 'Nexo Soluciones | Nuestro Proceso',
            '/blog': 'Nexo Soluciones | Blog'
        };
        return titles[path] || 'Nexo Soluciones';
    }
}

// Inicializar router cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    new Router();
});