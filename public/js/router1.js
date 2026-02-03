// Router SPA (Single Page Application) para sitios estáticos
class Router {
    constructor() {
        this.routes = {
            '/': 'home',
            '/servicios': 'servicios',
            '/nosotros': 'nosotros',
            '/proceso': 'proceso',
            '/contacto': 'contacto',
            '/blog': 'blog'
        };
        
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
        
        // Manejar navegación del navegador
        window.addEventListener('popstate', () => {
            this.loadContent();
        });
        
        // Cargar contenido inicial
        this.loadContent();
    }
    
    async navigate(url) {
        const path = new URL(url).pathname;
        history.pushState({}, '', path);
        await this.loadContent();
    }
    
    async loadContent() {
        const path = window.location.pathname;
        const page = this.routes[path] || '404';
        
        try {
            // Cargar el HTML de la página (archivos separados en /pages/)
            const response = await fetch(`/pages/${page}.html`);
            const html = await response.text();
            
            document.getElementById('app').innerHTML = html;
            
            // Actualizar título
            document.title = this.getPageTitle(path);
            
            // Disparar evento personalizado para scripts específicos
            window.dispatchEvent(new CustomEvent('pagechanged', {
                detail: { page, path }
            }));
            
        } catch (error) {
            console.error('Error cargando página:', error);
            // Cargar página 404
            const response = await fetch('/pages/404.html');
            const html = await response.text();
            document.getElementById('app').innerHTML = html;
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