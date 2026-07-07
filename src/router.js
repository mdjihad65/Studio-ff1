// CLIENT-SIDE ROUTER FOR FF STUDIO MULTI-PAGE SPA

const ROUTES = {
  'home': { path: '/pages/home.html', title: 'Free Fire Studio - Custom Game Bio, Fancy Text & Stylish Symbols' },
  'bio': { path: '/pages/bio.html', title: 'Free Fire Studio - Custom Game Bio Builder' },
  'namegen': { path: '/pages/namegen.html', title: 'Free Fire Studio - Free Fire Name Generator' },
  'fancy': { path: '/pages/fancy.html', title: 'Free Fire Studio - Fancy Text Generator' },
  'symbols': { path: '/pages/symbols.html', title: 'Free Fire Studio - Free Fire Stylish Symbols' },
  'contact': { path: '/pages/contact.html', title: 'Free Fire Studio - Get in Touch' },
  'author': { path: '/pages/author.html', title: 'Free Fire Studio - Developer Portfolio' }
};

class Router {
  constructor() {
    this.appContainer = null;
    this.currentRoute = null;
    
    // Bind methods
    this.handlePopState = this.handlePopState.bind(this);
    this.handleLinkClick = this.handleLinkClick.bind(this);
  }

  init() {
    this.appContainer = document.getElementById('app');
    if (!this.appContainer) {
      console.error('App container not found!');
      return;
    }

    // Handle browser back/forward buttons
    window.addEventListener('popstate', this.handlePopState);

    // Global interceptor for data-route navigation clicks
    document.addEventListener('click', this.handleLinkClick);

    // Initial routing based on current URL path
    const initialRoute = this.getRouteFromPath(window.location.pathname);
    this.navigate(initialRoute, true, true);
  }

  getRouteFromPath(path) {
    // Normalizes pathname to map to a valid route
    const cleanPath = path.toLowerCase().replace(/^\/+/, '').replace(/\/+$/, '');
    if (!cleanPath || cleanPath === 'index.html') return 'home';
    return ROUTES[cleanPath] ? cleanPath : 'home';
  }

  async navigate(routeId, replaceState = false, isInitial = false) {
    const route = ROUTES[routeId];
    if (!route) {
      console.warn(`Route ${routeId} not found, redirecting to home.`);
      this.navigate('home', replaceState, isInitial);
      return;
    }

    // Set page title immediately
    document.title = route.title;

    // Update browser URL
    const urlPath = routeId === 'home' ? '/' : `/${routeId}`;
    if (replaceState) {
      window.history.replaceState({ routeId }, route.title, urlPath);
    } else if (window.location.pathname !== urlPath) {
      window.history.pushState({ routeId }, route.title, urlPath);
    }

    this.currentRoute = routeId;

    // Access the loading bar
    const loadingBar = document.getElementById('top-loading-bar');
    if (loadingBar && !isInitial) {
      loadingBar.style.transition = 'none';
      loadingBar.style.width = '0%';
      loadingBar.style.opacity = '1';
      // Force a reflow
      void loadingBar.offsetWidth;
      loadingBar.style.transition = 'width 400ms cubic-bezier(0.1, 0.8, 0.3, 1), opacity 300ms ease';
      loadingBar.style.width = '75%';
    }

    try {
      // Fetch the page fragment
      const response = await fetch(route.path);
      if (!response.ok) {
        throw new Error(`Failed to fetch page fragment for ${routeId}`);
      }
      
      const htmlContent = await response.text();

      // Inject content with an initial fade-out state
      this.appContainer.style.opacity = '0';
      this.appContainer.style.transform = 'translateY(10px)';
      this.appContainer.style.transition = 'opacity 150ms ease, transform 150ms ease';

      // Small delay to allow fade out before injecting new markup
      await new Promise(resolve => setTimeout(resolve, 150));

      this.appContainer.innerHTML = htmlContent;

      // Update sidebar/nav link active states
      this.updateActiveNavLinks(routeId);

      // Force a layout reflow, then animate the incoming page
      requestAnimationFrame(() => {
        this.appContainer.style.opacity = '1';
        this.appContainer.style.transform = 'translateY(0)';
      });

      // Complete the loading bar animation
      if (loadingBar && !isInitial) {
        loadingBar.style.transition = 'width 150ms ease-out, opacity 150ms ease-out';
        loadingBar.style.width = '100%';
        setTimeout(() => {
          loadingBar.style.opacity = '0';
          setTimeout(() => {
            loadingBar.style.width = '0%';
          }, 150);
        }, 150);
      }

      // Dispatch custom event to notify app.js to trigger per-page setup and data lazy-loading
      const event = new CustomEvent('page-loaded', { 
        detail: { pageId: routeId } 
      });
      document.dispatchEvent(event);

      // Scroll to the top of page smoothly after navigation
      window.scrollTo({ top: 0, behavior: 'smooth' });

    } catch (error) {
      console.error('Routing Error:', error);
      if (loadingBar && !isInitial) {
        loadingBar.style.transition = 'width 150ms ease-out, opacity 150ms ease-out';
        loadingBar.style.width = '100%';
        setTimeout(() => {
          loadingBar.style.opacity = '0';
        }, 150);
      }
      this.appContainer.innerHTML = `
        <div class="text-center py-20 space-y-4">
          <i class="fa-solid fa-triangle-exclamation text-rose-500 text-4xl"></i>
          <h2 class="text-lg font-bold text-zinc-800">Failed to Load Workspace</h2>
          <p class="text-xs text-zinc-500 max-w-sm mx-auto">Please check your network connection or return to the main homepage.</p>
          <button data-route="home" class="py-2.5 px-5 bg-zinc-900 text-white text-xs font-bold rounded-xl active:scale-95 transition-all cursor-pointer">
            Return Home
          </button>
        </div>
      `;
    }
  }

  handlePopState(e) {
    const routeId = e.state?.routeId || this.getRouteFromPath(window.location.pathname);
    this.navigate(routeId, true);
  }

  handleLinkClick(e) {
    const target = e.target.closest('[data-route]');
    if (target) {
      e.preventDefault();
      const routeId = target.getAttribute('data-route');
      this.navigate(routeId);
    }
  }

  updateActiveNavLinks(routeId) {
    // 1. Sidebar items (re-evaluate highlighting)
    const sidebarLinkHome = document.getElementById('sidebar-link-home');
    const sidebarLinkBio = document.getElementById('sidebar-link-bio');
    const sidebarLinkNamegen = document.getElementById('sidebar-link-namegen');
    const sidebarLinkFancy = document.getElementById('sidebar-link-fancy');
    const sidebarLinkSymbols = document.getElementById('sidebar-link-symbols');
    const sidebarLinkContact = document.getElementById('sidebar-link-contact');
    const sidebarLinkProfileItem = document.getElementById('sidebar-link-profile-item');

    // Define standard inactive and active class sets
    const activeClasses = ['bg-zinc-100', 'border-zinc-200/80', 'text-zinc-950', 'font-semibold'];
    const inactiveClasses = ['bg-zinc-50/50', 'border-zinc-100/80', 'text-zinc-600', 'font-medium'];

    const setLinkState = (link, isActive) => {
      if (!link) return;
      if (isActive) {
        link.classList.add(...activeClasses);
        link.classList.remove(...inactiveClasses);
        // Replace icon colors specifically for active links
        const icon = link.querySelector('i');
        if (icon) {
          icon.classList.remove('text-zinc-400');
          icon.classList.add('text-rose-500');
        }
      } else {
        link.classList.remove(...activeClasses);
        link.classList.add(...inactiveClasses);
        const icon = link.querySelector('i');
        if (icon) {
          icon.classList.remove('text-rose-500');
          icon.classList.add('text-zinc-400');
        }
      }
    };

    // Apply state changes based on route
    setLinkState(sidebarLinkHome, routeId === 'home');
    setLinkState(sidebarLinkBio, routeId === 'bio');
    setLinkState(sidebarLinkNamegen, routeId === 'namegen');
    setLinkState(sidebarLinkFancy, routeId === 'fancy');
    setLinkState(sidebarLinkSymbols, routeId === 'symbols');
    setLinkState(sidebarLinkContact, routeId === 'contact');
    setLinkState(sidebarLinkProfileItem, routeId === 'author');
  }
}

export const router = new Router();
