/* Vercel Web Analytics - v2.0.1 - Standalone version for static sites */
(function() {
  'use strict';
  
  // Check if we're in a browser environment
  if (typeof window === 'undefined') return;
  
  // Initialize the analytics queue
  function initQueue() {
    if (window.va) return;
    window.va = function va() {
      var params = Array.prototype.slice.call(arguments);
      if (!window.vaq) window.vaq = [];
      window.vaq.push(params);
    };
  }
  
  // Detect environment
  function detectEnvironment() {
    try {
      var env = typeof process !== 'undefined' && process.env && process.env.NODE_ENV;
      if (env === 'development' || env === 'test') {
        return 'development';
      }
    } catch (e) {}
    return 'production';
  }
  
  // Set mode
  function setMode(mode) {
    mode = mode || 'auto';
    if (mode === 'auto') {
      window.vam = detectEnvironment();
    } else {
      window.vam = mode;
    }
  }
  
  // Load analytics script
  function loadScript(props) {
    var mode = props.mode || 'auto';
    setMode(mode);
    
    var src = props.scriptSrc || 'https://va.vercel-scripts.com/v1/script.debug.js';
    var endpoint = props.endpoint;
    var dsn = props.dsn;
    
    // Check if script is already loaded
    if (document.head.querySelector('script[src*="' + src + '"]')) {
      return;
    }
    
    var script = document.createElement('script');
    script.src = src;
    script.defer = true;
    
    // Set data attributes
    script.setAttribute('data-sdkn', '@vercel/analytics');
    script.setAttribute('data-sdkv', '2.0.1');
    
    if (endpoint) {
      script.setAttribute('data-endpoint', endpoint);
    }
    if (dsn) {
      script.setAttribute('data-dsn', dsn);
    }
    
    var framework = props.framework || 'vanilla';
    if (framework) {
      script.setAttribute('data-framework', framework);
    }
    
    if (props.disableAutoTrack) {
      script.setAttribute('data-auto-track', 'false');
    }
    
    script.onerror = function() {
      console.error('Failed to load Vercel Analytics script');
    };
    
    document.head.appendChild(script);
  }
  
  // Main inject function
  function inject(props) {
    props = props || {};
    
    // Set debug to false by default in production
    if (props.debug === undefined) {
      props.debug = detectEnvironment() === 'development';
    }
    
    initQueue();
    
    // Register beforeSend hook if provided
    if (props.beforeSend && window.va) {
      window.va('beforeSend', props.beforeSend);
    }
    
    // Load the script
    loadScript(props);
  }
  
  // Track custom events
  function track(name, properties) {
    if (!window.va) {
      console.warn('Vercel Analytics not initialized');
      return;
    }
    
    try {
      // Validate properties - only allow primitives
      if (properties) {
        var validProps = {};
        for (var key in properties) {
          if (properties.hasOwnProperty(key)) {
            var value = properties[key];
            if (typeof value === 'object' && value !== null) {
              console.warn('Property "' + key + '" is an object and will be ignored. Only strings, numbers, booleans, and null are allowed.');
            } else {
              validProps[key] = value;
            }
          }
        }
        window.va('event', { name: name, data: validProps });
      } else {
        window.va('event', { name: name });
      }
    } catch (err) {
      console.error('Error tracking event:', err);
    }
  }
  
  // Page view tracking (manual)
  function pageview(opts) {
    if (!window.va) {
      console.warn('Vercel Analytics not initialized');
      return;
    }
    
    opts = opts || {};
    var route = opts.route || window.location.pathname;
    
    try {
      window.va('pageview', { route: route });
    } catch (err) {
      console.error('Error tracking pageview:', err);
    }
  }
  
  // Export to window
  window.vercelAnalytics = {
    inject: inject,
    track: track,
    pageview: pageview
  };
  
  // Auto-initialize with default settings
  // This will work automatically when deployed to Vercel
  inject({
    mode: 'auto',
    debug: false
  });
  
})();
