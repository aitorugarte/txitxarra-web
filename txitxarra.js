/*! ==========================================================================
 *  txitxarra.js — imágenes, accesibilidad, datos estructurados y cookies
 *  Carga:  <script src=".../txitxarra.js?v=1"></script>   (SIN defer)
 *  No fija cookies. No depende de jQuery.
 *  v1.5.3 — enero 2027
 * ========================================================================== */

(function () {
  'use strict';

  var ready = function (fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  };

  /* ------------------------------------------------------------------
     1. IMÁGENES
     14 imágenes en la home, ninguna con lazy ni dimensiones.
     ------------------------------------------------------------------ */
  function images() {
    var first = true;
    document.querySelectorAll('.venta img, .alquiler img, .promocion img').forEach(function (img) {
      if (first) { first = false; return; }          // la 1.ª entra en el LCP
      if (!img.hasAttribute('loading')) img.setAttribute('loading', 'lazy');
      img.setAttribute('decoding', 'async');
    });

    // Los thumbs de Inmoweb son 585×335. Fijarlo elimina el salto de layout.
    document.querySelectorAll('img[src*="/thumb/585_335/"]').forEach(function (img) {
      if (!img.getAttribute('width')) { img.setAttribute('width', 585); img.setAttribute('height', 335); }
    });

    // alt = código de referencia ("PIS0422"). Lo reescribimos con algo legible.
    document.querySelectorAll('.venta, .alquiler').forEach(function (card) {
      var zona = card.querySelector('h3');
      var tipo = card.querySelector('.descripcionCaracteristicas h4 a');
      if (!zona && !tipo) return;
      var txt = [tipo && tipo.textContent.trim(), zona && zona.textContent.trim()]
        .filter(Boolean).join(', ');
      card.querySelectorAll('figure img').forEach(function (img) {
        if (txt) img.setAttribute('alt', txt);
      });
    });
  }

  /* ------------------------------------------------------------------
     2. ACCESIBILIDAD
     El documento no tiene ni un atributo ARIA y los 60+ disparadores
     de menú son <a> sin href: no reciben foco ni responden al teclado.
     ------------------------------------------------------------------ */
  function a11y() {
    // Landmark principal + salto de navegación
    var content = document.getElementById('content');
    if (content && !content.hasAttribute('role')) {
      content.setAttribute('role', 'main');
      content.id = content.id || 'content';
      var skip = document.createElement('a');
      skip.className = 'txx-skip';
      skip.href = '#content';
      skip.textContent = 'Ir al contenido';
      document.body.insertBefore(skip, document.body.firstChild);
    }

    var nav = document.querySelector('#navegacion nav');
    if (nav) nav.setAttribute('aria-label', 'Navegación principal');

    // Botones solo-icono
    var names = [
      ['#navToggle button', 'Abrir el menú'],
      ['#searchToggle button', 'Abrir el buscador'],
      ['#whatsapp_chat a', 'Escribir por WhatsApp al 607 742 247'],
      ['#toTop', 'Volver arriba'],
      ['.swiper-button-prev', 'Foto anterior'],
      ['.swiper-button-next', 'Foto siguiente']
    ];
    names.forEach(function (pair) {
      document.querySelectorAll(pair[0]).forEach(function (el) {
        if (!el.getAttribute('aria-label')) el.setAttribute('aria-label', pair[1]);
      });
    });

    // Disparadores de desplegable: focusables y operables por teclado
    document.querySelectorAll('.dropDownMenu > a:not([href])').forEach(function (a) {
      a.setAttribute('tabindex', '0');
      a.setAttribute('role', 'button');
      a.setAttribute('aria-expanded', 'false');
      var sub = a.parentNode.querySelector('ul');
      if (sub) a.setAttribute('aria-haspopup', 'true');

      a.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          var open = a.getAttribute('aria-expanded') === 'true';
          a.setAttribute('aria-expanded', String(!open));
          a.parentNode.classList.toggle('txx-open', !open);
        }
        if (e.key === 'Escape') {
          a.setAttribute('aria-expanded', 'false');
          a.parentNode.classList.remove('txx-open');
          a.blur();
        }
      });
    });

    // Newsletter: <input type="text"> sin label, sin nombre accesible
    var mail = document.getElementById('email_newsletter');
    if (mail) {
      mail.type = 'email';
      mail.setAttribute('autocomplete', 'email');
      mail.setAttribute('inputmode', 'email');
      mail.setAttribute('placeholder', 'nombre@correo.com');
      mail.id = 'email_newsletter';
      if (!document.querySelector('label[for="email_newsletter"]')) {
        var lab = document.createElement('label');
        lab.className = 'txx-label';
        lab.setAttribute('for', 'email_newsletter');
        lab.textContent = 'Tu correo electrónico';
        mail.parentNode.insertBefore(lab, mail);
      }
    }

    // Enlace de contacto rotulado con la frase de bienvenida entera
    document.querySelectorAll('a.masInfoContact').forEach(function (a) {
      if (a.textContent.trim().length > 30) {
        var icon = a.querySelector('i');
        a.textContent = '';
        if (icon) a.appendChild(icon);
        a.appendChild(document.createTextNode(' Contactar'));
      }
    });

    // Buscador: avisar de por qué el botón nace deshabilitado
    document.querySelectorAll('#buscador button[disabled]').forEach(function (b) {
      b.setAttribute('aria-describedby', 'txx-busq-ayuda');
    });
    var help = document.getElementById('openProperty');
    if (help && !document.getElementById('txx-busq-ayuda')) {
      var s = document.createElement('span');
      s.id = 'txx-busq-ayuda';
      s.className = 'txx-sr';
      s.textContent = 'Elige al menos un criterio para activar la búsqueda.';
      help.appendChild(s);
    }
  }

  /* ------------------------------------------------------------------
     3. CONTENEDORES VACÍOS
     Sin redes sociales configuradas, Inmoweb pinta igualmente el bloque:
     un icono de globo terráqueo seguido de nada.
     ------------------------------------------------------------------ */
  function vacios() {
    var vacio = function (el) { return !el || el.textContent.trim() === '' && !el.querySelector('li,a,img'); };

    document.querySelectorAll('ul.socialLinks').forEach(function (ul) {
      if (vacio(ul)) {
        ul.classList.add('txx-vacio');
        var wrap = ul.closest('div.socialLinks');           // arrastra el icono suelto
        if (wrap && !wrap.querySelector('li')) wrap.classList.add('txx-vacio');
      }
    });

    ['#accesosDirectos', '.home_section_parent'].forEach(function (sel) {
      document.querySelectorAll(sel).forEach(function (el) {
        if (vacio(el)) el.classList.add('txx-vacio');
      });
    });
  }

  /* ------------------------------------------------------------------
     4. DATOS ESTRUCTURADOS
     Cero JSON-LD en todo el sitio. Se genera desde el DOM visible.
     ------------------------------------------------------------------ */
  function jsonld() {
    function add(obj) {
      var s = document.createElement('script');
      s.type = 'application/ld+json';
      s.textContent = JSON.stringify(obj);
      document.head.appendChild(s);
    }

    // Si los datos de la agencia ya vienen en la página (panel de Inmoweb), no se repiten
    if (!/"RealEstateAgent"/.test([].map.call(document.querySelectorAll('script[type="application/ld+json"]'), function (s) { return s.textContent; }).join(''))) add({
      '@context': 'https://schema.org',
      '@type': 'RealEstateAgent',
      name: 'Inmobiliaria Txitxarra',
      url: 'https://www.txitxarra.com/',
      image: 'https://storage.googleapis.com/static.inmoweb.es/clients/2658/logo/logo.png',
      telephone: ['+34944838066', '+34607742247'],
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'Calle Genaro Oraá, 6',
        postalCode: '48980',
        addressLocality: 'Santurtzi',
        addressRegion: 'Bizkaia',
        addressCountry: 'ES'
      },
      areaServed: {
        '@type': 'City',
        name: 'Santurtzi',
        containedInPlace: { '@type': 'AdministrativeArea', name: 'Bizkaia' }
      },
      knowsLanguage: ['es', 'eu', 'en']
    });

    // Ficha de propiedad
    var h1 = document.querySelector('#detalle #ficha .headerLeft h1');
    if (!h1) return;
    var precio = document.querySelector('#detalle #ficha .headerRight .precio');
    var num = precio && precio.textContent.replace(/[^\d]/g, '');
    var foto = document.querySelector('#detalle #ficha img');

    var offer = { '@type': 'Offer', availability: 'https://schema.org/InStock', priceCurrency: 'EUR' };
    if (num) offer.price = num;

    add({
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: h1.textContent.trim(),
      image: foto ? foto.src : undefined,
      description: (document.querySelector('meta[name="description"]') || {}).content,
      offers: offer,
      seller: { '@type': 'RealEstateAgent', name: 'Inmobiliaria Txitxarra' }
    });
  }

  /* ------------------------------------------------------------------
     5. CANONICAL
     No hay ninguna en el sitio.
     ------------------------------------------------------------------ */
  function canonical() {
    if (document.querySelector('link[rel="canonical"]')) return;
    // Con parámetros (?id_tipo_operacion=1) la URL recortada sería otra página:
    // venta y alquiler acabarían apuntando a la misma canónica.
    if (location.search) return;
    var l = document.createElement('link');
    l.rel = 'canonical';
    l.href = location.origin + location.pathname;
    document.head.appendChild(l);
  }

  /* ------------------------------------------------------------------
     5b. CAPTACIÓN: plegar los datos opcionales
     Solo se pliega lo que Inmoweb NO marca con .vrequerido. Los campos
     siguen en el formulario y se envían igual si se rellenan.
     ------------------------------------------------------------------ */
  function captacion() {
    var fs = document.querySelector('#frmCaptacion fieldset.detalleInmueble');
    if (!fs) return;
    var op = [].filter.call(fs.querySelectorAll('.line'), function (l) {
      return !l.querySelector('.vrequerido') && !l.querySelector('textarea,input[type="file"]');
    });
    if (!op.length) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'txx-mas';
    var pinta = function (abierto) {
      op.forEach(function (l) { l.classList.toggle('txx-oculto', !abierto); });
      b.setAttribute('aria-expanded', String(abierto));
      b.textContent = abierto ? 'Ocultar los datos opcionales' : 'Añadir más datos del piso (opcional)';
    };
    op[0].parentNode.insertBefore(b, op[0]);
    pinta(false);
    b.addEventListener('click', function () { pinta(b.getAttribute('aria-expanded') !== 'true'); });
  }

  /* ------------------------------------------------------------------
     5c. ENLACES DE LAS TARJETAS
     "más" repetido en cada tarjeta no dice nada ni a Google ni a un lector
     de pantalla. Pasa a "Ver el piso", "Ver el local"…
     ------------------------------------------------------------------ */
  function enlaces() {
    document.querySelectorAll('a.masInfoPropiedad').forEach(function (a) {
      var card = a.closest('.venta, .alquiler');
      var tipo = card && card.querySelector('.descripcionCaracteristicas h4 a');
      var t = tipo ? tipo.textContent.trim() : '';
      var que = /^Piso/i.test(t) ? 'el piso' : /^Local/i.test(t) ? 'el local' : /^Garaje/i.test(t) ? 'el garaje' : /^Trastero/i.test(t) ? 'el trastero' : '';
      if (!que || !/^\s*m[áa]s\s*$/i.test(a.textContent)) return;
      var i = a.querySelector('i');
      a.textContent = '';
      if (i) a.appendChild(i);
      a.appendChild(document.createTextNode(' Ver ' + que));
      var zona = card.querySelector('h3');
      a.setAttribute('aria-label', 'Ver ' + que + (zona ? ', ' + zona.textContent.trim() : ''));
    });
  }

  /* ------------------------------------------------------------------
     5d. NOMBRES ACCESIBLES Y TECLADO
     Inmoweb pinta los rótulos pero no los une a su campo, y sus
     desplegables solo responden al ratón.
     ------------------------------------------------------------------ */
  var nId = 0;
  function limpio(t) { return (t || '').replace(/\s+/g, ' ').replace(/[:*\s]+$/, '').trim(); }
  function nombres() {
    document.querySelectorAll('form .line').forEach(function (l) {
      var lab = l.querySelector('label');
      var campos = [].filter.call(l.querySelectorAll('input,select,textarea'), function (c) {
        return c.type !== 'hidden' && !c.getAttribute('aria-label') && !(c.id && document.querySelector('label[for="' + c.id + '"]'));
      });
      var rot = lab ? limpio(lab.textContent) : '';
      campos.forEach(function (c) {
        if (c.type === 'checkbox' || c.type === 'radio') {
          var caja = c.closest('span') || c.parentNode;
          var t = limpio(caja.textContent) || limpio(l.textContent);
          c.setAttribute('aria-label', rot && rot !== t && t.indexOf(rot) < 0 ? rot + ': ' + t : t || rot);
        } else if (campos.length === 1 && lab && !lab.contains(c)) {
          if (!c.id) c.id = 'txx-c' + (++nId);
          lab.setAttribute('for', c.id);
        } else {
          var ex = /_min$/.test(c.name) ? ' desde' : /_max$/.test(c.name) ? ' hasta' : '';
          c.setAttribute('aria-label', (rot || limpio(c.getAttribute('placeholder')) || c.name) + ex);
        }
      });
    });
    var suelto = { global_ref: 'Número de referencia', direccion_via_tipo: 'Tipo de vía', planta: 'Planta', divisa: 'Moneda' };
    Object.keys(suelto).forEach(function (k) {
      document.querySelectorAll('#' + k + ',[name="' + k + '"]').forEach(function (c) { c.setAttribute('aria-label', suelto[k]); });
    });
    // Cada vista del listado lleva su nombre oculto dentro de un <p>
    document.querySelectorAll('.headerResults a').forEach(function (a) {
      var p = a.querySelector('p');
      if (p && !a.getAttribute('aria-label')) a.setAttribute('aria-label', 'Ver como ' + limpio(p.textContent).toLowerCase());
    });
    document.querySelectorAll('input[autocomplete="nknoff"]').forEach(function (i) { i.setAttribute('autocomplete', 'off'); });
    var w = document.getElementById('whatsapp_chat');
    if (w) { w.setAttribute('role', 'complementary'); w.setAttribute('aria-label', 'WhatsApp'); }

    // Piezas que los plugins de Inmoweb crean sin nombre
    document.querySelectorAll('.swiper-button-prev, .swiper-button-next').forEach(function (b) { b.setAttribute('role', 'button'); b.setAttribute('tabindex', '0'); });
    document.querySelectorAll('.fotorama__fullscreen-icon').forEach(function (b) { b.setAttribute('aria-label', 'Ver a pantalla completa'); });
    document.querySelectorAll('.fotorama__nav__frame').forEach(function (b, i) { b.setAttribute('aria-label', 'Ver foto ' + (i + 1)); });
    document.querySelectorAll('.fotorama__arr').forEach(function (b) { b.setAttribute('aria-label', b.classList.contains('fotorama__arr--prev') ? 'Foto anterior' : 'Foto siguiente'); });
    var h = document.querySelector('#ficha h1'), titulo = h ? limpio(h.textContent) : 'Inmobiliaria Txitxarra, Santurtzi';
    document.querySelectorAll('.nivo-main-image:not([alt]), .fotorama img:not([alt]), #ficha img:not([alt])').forEach(function (i) { i.setAttribute('alt', titulo); });
    document.querySelectorAll('.globalSelector input[type="text"]:not([aria-label])').forEach(function (i) { i.setAttribute('aria-label', 'Escribe para filtrar la lista'); });

    // Jerarquía de títulos: un nivel 1 por página y sin saltos
    if (!document.querySelector('h1')) {
      var t = document.querySelector('#content h2');
      if (t) { t.setAttribute('role', 'heading'); t.setAttribute('aria-level', '1'); }
    }
    if (document.body.id !== 'home') {
      document.querySelectorAll('.venta > h3, .alquiler > h3, #ficha h3, .colDch h3').forEach(function (h) {
        h.setAttribute('role', 'heading'); h.setAttribute('aria-level', '2');
      });
      document.querySelectorAll('.venta h4, .alquiler h4, #ficha h4').forEach(function (h) {
        h.setAttribute('role', 'heading'); h.setAttribute('aria-level', '3');
      });
    } else {
      document.querySelectorAll('h3').forEach(function (h) {
        if (h.closest('.venta, .alquiler')) return;
        h.setAttribute('role', 'heading'); h.setAttribute('aria-level', '2');
      });
    }

    // Desplegables del buscador con teclado
    document.querySelectorAll('.globalSelector').forEach(function (g) {
      if (g.hasAttribute('data-txx')) return;
      g.setAttribute('data-txx', '');
      // Inmoweb abre la lista al pulsar .value y elige al pulsar el <a> de cada opción
      var valor = g.querySelector('.value') || g;
      var pulsa = function (x) { x.click(); };
      var linea = g.closest('.line'), lab = linea && linea.querySelector('label');
      g.setAttribute('role', 'group');
      g.setAttribute('tabindex', '0');
      g.setAttribute('aria-label', lab ? limpio(lab.textContent) : 'Opciones');
      g.querySelectorAll('li').forEach(function (li) { li.setAttribute('tabindex', '0'); });
      g.addEventListener('keydown', function (e) {
        var li = e.target.closest('li');
        if (e.key === 'Enter' || e.key === ' ') {
          if (e.target.closest('a.remove')) return;
          e.preventDefault();
          pulsa(li ? li.querySelector('a') || li : valor);
        } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          var ls = [].filter.call(g.querySelectorAll('li'), function (x) { return x.offsetHeight; });
          var i = ls.indexOf(li) + (e.key === 'ArrowDown' ? 1 : -1);
          if (ls[i]) ls[i].focus();
        } else if (e.key === 'Escape' && g.classList.contains('opened')) { pulsa(valor); g.focus(); }
      });
    });
  }

  /* ------------------------------------------------------------------
     5f. DATOS QUE NO SE TRADUCEN
     El euskera lo pone Google Translate y convertía el correo en
     «higiezinak@txitxarra.com». Se protege en cualquier idioma.
     ------------------------------------------------------------------ */
  function sinTraducir() {
    var fija = function (e) { e.setAttribute('translate', 'no'); e.classList.add('notranslate'); };
    document.querySelectorAll('a[href^="mailto:"], a[href^="tel:"], a[href*="wa.me"], .email span, .tlf, .agencia, .direccion, .poblacionProvincia').forEach(fija);
    // Correos, web y nombre escritos como texto suelto
    var re = /[\w.+-]+@[\w-]+(?:\.[\w-]+)+|(?:www\.)?txitxarra\.com|Inmobiliaria Txitxarra/gi;
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n, lista = [];
    while ((n = w.nextNode())) {
      re.lastIndex = 0;
      if (re.test(n.data) && !n.parentElement.closest('.notranslate,.globalSelector,script,style,textarea,select,option,title')) lista.push(n);
    }
    lista.forEach(function (t) {
      var f = document.createDocumentFragment(), i = 0;
      t.data.replace(re, function (m, pos) {
        f.appendChild(document.createTextNode(t.data.slice(i, pos)));
        var s = document.createElement('span'); s.textContent = m; fija(s); f.appendChild(s);
        i = pos + m.length; return m;
      });
      f.appendChild(document.createTextNode(t.data.slice(i)));
      t.parentNode.replaceChild(f, t);
    });
  }

  /* ------------------------------------------------------------------
     5g. «ORDENAR POR» Y BÚSQUEDA AVANZADA
     ------------------------------------------------------------------ */
  function menus() {
    var b = document.getElementById('abreFiltroResultado'), l = document.getElementById('filtroResultadoAbrir');
    if (b && l) {
      // Inmoweb lo abre al pasar el ratón y lo cerraba al hacer clic
      if (window.jQuery) window.jQuery(b).off('click');
      b.setAttribute('role', 'button'); b.setAttribute('tabindex', '0'); b.setAttribute('aria-controls', 'filtroResultadoAbrir');
      var pon = function (v) { l.classList.toggle('txx-abierto', v); b.setAttribute('aria-expanded', String(v)); };
      pon(false);
      b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); pon(!l.classList.contains('txx-abierto')); });
      b.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); b.click(); } });
      ['click', 'touchstart'].forEach(function (t) { document.addEventListener(t, function (e) { if (!l.contains(e.target) && !b.contains(e.target)) pon(false); }, { passive: true }); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape') pon(false); });
    }
    // El control de precio de Inmoweb (jQuery UI) solo entiende el ratón: se le traduce el dedo
    // (se escucha en el documento porque Inmoweb crea el control más tarde)
    var raton = function (tipo, t, d) { d.dispatchEvent(new MouseEvent(tipo, { bubbles: true, cancelable: true, view: window, clientX: t.clientX, clientY: t.clientY, screenX: t.screenX, screenY: t.screenY, button: 0, buttons: tipo === 'mouseup' ? 0 : 1 })); };
    var arrastra = false;
    document.addEventListener('touchstart', function (e) {
      if (e.touches.length > 1 || !e.target.closest || !e.target.closest('.ui-slider')) return;
      arrastra = true; raton('mousedown', e.changedTouches[0], e.target);
    }, { passive: true });
    document.addEventListener('touchmove', function (e) {
      if (!arrastra) return;
      if (e.cancelable) e.preventDefault();
      raton('mousemove', e.changedTouches[0], document);
    }, { passive: false });
    ['touchend', 'touchcancel'].forEach(function (n) {
      document.addEventListener(n, function (e) {
        if (!arrastra) return;
        arrastra = false; if (e.cancelable) e.preventDefault();
        raton('mouseup', e.changedTouches[0], document);
      }, { passive: false });
    });
    // En la vista horizontal Inmoweb marca dos botones a la vez
    var vh = document.querySelector('.vistaResultados a[data-tipo="box_horizontal"].activo'), vv = document.querySelector('.vistaResultados a[data-tipo="box_vertical"].activo');
    if (vh && vv && document.querySelector('#offers.box_horizontal')) vv.classList.remove('activo');
    // Simulador de hipotecas: la plantilla deja los años fuera de su desplegable
    document.querySelectorAll('form.simulator option').forEach(function (o) {
      if (o.parentElement.closest('select')) return;
      var s = o.parentElement.querySelector('select');
      if (s) s.appendChild(o);
    });
    var m = document.getElementById('buscadorAvanzado'), c = document.getElementById('buscador');
    if (m && c && c.contains(m)) {
      var mira = function () { c.classList.toggle('txx-encima', getComputedStyle(m).display !== 'none'); };
      new MutationObserver(mira).observe(m, { attributes: true, attributeFilter: ['style', 'class'] });
      mira();
    }
    // Con una ventana abierta, la cabecera y los botones flotantes no la tapan en móvil
    var ve = function () {
      var hay = [].some.call(document.querySelectorAll('.modal'), function (e) { return e.offsetWidth > 0; });
      document.documentElement.classList.toggle('txx-ventana', hay);
    };
    document.querySelectorAll('.modal').forEach(function (e) {
      for (var n = e, i = 0; n && n !== document.body && i < 3; n = n.parentElement, i++)
        new MutationObserver(ve).observe(n, { attributes: true, attributeFilter: ['style', 'class'] });
    });
    ve();
  }

  /* ------------------------------------------------------------------
     5e. ¿VENDES O ALQUILAS?: FORMULARIO CORTO
     El de captación pide 11 datos obligatorios y el panel no deja quitar
     campos. Se usa el de contacto de Inmoweb (nombre, correo, teléfono y
     comentarios) y se le añade vender/alquilar y la dirección, que viajan
     dentro de "Comentarios". Envío, captcha y avisos son los de Inmoweb.
     Si este código fallara, el menú abre el formulario largo de siempre.
     ------------------------------------------------------------------ */
  function vender() {
    document.querySelectorAll('a[href]').forEach(function (a) {
      if (/^(https?:\/\/(www\.)?txitxarra\.com)?(\/gb)?\/form_captacion\/?$/.test(a.getAttribute('href'))) a.setAttribute('href', '/contact/#vender');
    });
    // Quien llega desde Google al formulario largo tiene arriba el acceso al corto
    var tx = /^(\/gb)?\/form_captacion\/?$/.test(location.pathname) && document.querySelector('#seccionInterna .texto');
    if (tx) {
      tx.innerHTML = '<p>Déjanos tus datos y te llamamos. Llevamos más de 30 años en la intermediación inmobiliaria.</p>' +
        '<p><a class="txx-atajo" href="/contact/#vender">Quiero que me llaméis</a></p>' +
        '<p>Si prefieres darnos ya todos los detalles, rellena este formulario. Los campos marcados con * son obligatorios.</p>';
    }
    window.addEventListener('hashchange', function () { if (/^(\/gb)?\/contact\/?$/.test(location.pathname) && !/googtrans/.test(location.hash)) location.reload(); });
    var f = document.getElementById('frmContact');
    if (!f || !(location.hash === '#vender' || document.documentElement.hasAttribute('data-vender'))) return;
    var com = f.querySelector('textarea[name="comment"]'), lin = com && com.closest('.line');
    if (!lin) return;
    document.body.classList.add('txx-vender');
    document.title = '¿Vendes o alquilas? | Inmobiliaria Txitxarra, Santurtzi';
    var h = document.querySelector('#contacto h2'), t = document.querySelector('#contacto .texto');
    if (h) h.textContent = '¿Vendes o alquilas?';
    if (t) t.textContent = 'Déjanos tus datos y te llamamos. Llevamos más de 30 años en la intermediación inmobiliaria.';
    document.querySelectorAll('#navLinks li.contact').forEach(function (l) { l.classList.remove('active'); });
    document.querySelectorAll('#navLinks li.captacion').forEach(function (l) { l.classList.add('active'); });

    var caja = document.createElement('div');
    caja.className = 'txx-corto';
    caja.innerHTML =
      '<div class="txx-que" role="radiogroup" aria-labelledby="txx-que-t"><span id="txx-que-t">¿Qué quieres hacer?</span>' +
      '<label><input type="radio" form="txx-aparte" name="txx_que" value="Vender" checked> Vender</label>' +
      '<label><input type="radio" form="txx-aparte" name="txx_que" value="Alquilar"> Alquilar</label></div>';
    var dir = document.createElement('div');
    dir.className = 'line txx-dir';
    dir.innerHTML = '<label for="txx-dir">Dirección del piso o local</label><div><input id="txx-dir" type="text" autocomplete="street-address"></div>';
    var mas = document.createElement('div');
    mas.className = 'line txx-extra';
    mas.innerHTML = '<label for="txx-extra">¿Algo más? (opcional)</label><div><textarea id="txx-extra" rows="3"></textarea></div>';
    f.querySelector('.line.name').parentNode.insertBefore(caja, f.querySelector('.line.name'));
    lin.parentNode.insertBefore(dir, lin);
    lin.parentNode.insertBefore(mas, lin);
    lin.style.setProperty('display', 'none', 'important');
    var junta = function () {
      var d = f.querySelector('#txx-dir').value.trim(), e = f.querySelector('#txx-extra').value.trim();
      com.value = 'Quiere ' + f.querySelector('.txx-que input:checked').value.toLowerCase() + '. Dirección: ' + (d || 'sin indicar') + '.' + (e ? ' Comentario: ' + e : '');
    };
    // form="txx-aparte" evita que la opción viaje como un campo más
    caja.addEventListener('change', junta);
    f.addEventListener('input', junta);
    junta();
    var b = f.querySelector('button[name="btnContacto"]');
    if (b) b.textContent = 'Quiero que me llaméis';
  }

  /* ------------------------------------------------------------------
     7. IDIOMAS
     Euskera: Inmoweb solo ofrece el traductor de Google. Los textos fijos
     (menús, botones, formularios, páginas) se ponen aquí, redactados, y se
     marcan para que Google no los toque. Las descripciones las sigue
     traduciendo él. Inglés: los textos que añade este fichero y los que
     Inmoweb deja en castellano.
     ------------------------------------------------------------------ */
  var EU = {
    'Inmobiliaria en Santurtzi, con más de 30 años de experiencia': 'Higiezinen agentzia Santurtzin, 30 urte baino gehiagoko esperientziarekin', 'Vendemos y alquilamos pisos, locales, garajes y trasteros en Santurtzi.': 'Santurtziko pisuak, lokalak, garajeak eta trastelekuak saldu eta alokatzen ditugu.', 'Conocemos bien el mercado del municipio. Trabajamos con rigor y cuidamos el trato: cada cliente necesita una cosa, y nos adaptamos a ella.': 'Ondo ezagutzen dugu herriko merkatua. Zorroztasunez egiten dugu lan, eta tratua zaintzen dugu: bezero bakoitzak bere beharrak ditu, eta horietara egokitzen gara.', 'En qué te ayudamos': 'Zertan lagunduko dizugun', 'Locales en venta': 'Lokalak salgai', 'Garajes en venta': 'Garajeak salgai', 'Trasteros en venta': 'Trastelekuak salgai', 'Locales en alquiler': 'Lokalak alokairuan', 'Vender o poner en alquiler': 'Saldu edo alokairuan jarri', 'Déjanos tus datos y te llamamos.': 'Utzi zure datuak eta deituko dizugu.', 'Rellenar el formulario': 'Bete galdetegia', 'Ven a vernos': 'Etorri bulegora', 'Dirección': 'Helbidea', 'Horario': 'Ordutegia', 'De lunes a viernes, de 9:30 a 13:30 y de 17:00 a 20:00': 'Astelehenetik ostiralera, 9:30etik 13:30era eta 17:00etatik 20:00etara', 'Correo': 'Posta',
    'Inmobiliaria Txitxarra': 'Inmobiliaria Txitxarra', 'Ir al contenido': 'Joan edukira', 'Inicio': 'Hasiera', 'Comprar': 'Erosi', 'Alquilar': 'Alokatu', 'Vender': 'Saldu',
    '¿Vendes o alquilas?': 'Saldu edo alokatu nahi duzu?', '¿Vendes o Alquilas?': 'Saldu edo alokatu nahi duzu?', 'La empresa': 'Enpresa', 'Contacto': 'Kontaktua', 'Buscador': 'Bilatzailea',
    'Español': 'Gaztelania', 'English': 'Ingelesa', 'Euskera': 'Euskara',
    'Tu inmobiliaria en Santurtzi': 'Zure higiezinen agentzia Santurtzin',
    'Te ayudamos a comprar, vender o alquilar tu piso, local o garaje. Más de 30 años en la intermediación inmobiliaria.': 'Pisua, lokala edo garajea erosi, saldu edo alokatu nahi duzu? Lagunduko dizugu. 30 urte baino gehiago daramatzagu higiezinen bitartekaritzan.',
    'Venta': 'Salgai', 'Alquiler': 'Alokairuan', 'Ver todas': 'Ikusi guztiak',
    'Garajes / Parkings': 'Garajeak', 'Locales comerciales': 'Lokalak', 'Pisos': 'Pisuak', 'Trasteros': 'Trastelekuak',
    'Buscar inmuebles': 'Bilatu higiezinak', 'Nº de referencia': 'Erreferentzia-zenbakia', 'Nº de referencia:': 'Erreferentzia:', 'Indique la referencia': 'Idatzi erreferentzia', 'Buscar': 'Bilatu',
    'Tipo de operación': 'Erosi edo alokatu', 'Tipo de operación:': 'Eragiketa:', 'Tipo de operación*': 'Eragiketa*', 'Indique el tipo de operación': 'Aukeratu eragiketa',
    'Tipo de propiedad': 'Higiezin mota', 'Tipo de propiedad:': 'Higiezin mota:', 'Tipo de propiedad*': 'Higiezin mota*', 'Indique el tipo de inmueble': 'Aukeratu higiezin mota',
    'Población': 'Herria', 'Población:': 'Herria:', 'Población*': 'Herria*', 'Seleccione al menos 1 población': 'Aukeratu gutxienez herri bat', 'España': 'Espainia',
    'Zona Avda. Murrieta': 'Murrieta hiribidea', 'Zona Centro': 'Erdialdea', 'Zona Itsasalde': 'Itsasalde', 'Zona José Miguel de Barandiarán': 'Jose Migel Barandiaran', 'Zona Kabiezes': 'Kabiezes', 'Zona Las Viñas': 'Las Viñas', 'Zona Mamariga': 'Mamariga', 'Zona San Juan de Dios/ Grupo Serantes': 'San Juan de Dios / Serantes', 'Zona Santa Eulalia': 'Santa Eulalia', 'Zona Txitxarra': 'Txitxarra',
    'Habitaciones': 'Logelak', 'Habitaciones:': 'Logelak:', 'Indique el número de dormitorios': 'Aukeratu logela kopurua', 'Todos los precios': 'Prezio guztiak',
    'Elige al menos un criterio para activar la búsqueda.': 'Bilatzeko, aukeratu gutxienez irizpide bat.',
    'Búsqueda Avanzada': 'Bilaketa aurreratua', 'Características': 'Ezaugarriak', 'Características:': 'Ezaugarriak:', 'de': 'min.', 'a': 'max.',
    'Baños': 'Bainugelak', 'Baños:': 'Bainugelak:', 'Nº Aseos:': 'Komunak:', 'Sup. Útil (m': 'Azalera erabilgarria (m', 'Sup. Construida (m': 'Azalera eraikia (m', 'Sup. Parcela (m': 'Lurzatia (m',
    'Sup. Útil': 'Azalera erabilgarria', 'Sup. Útil:': 'Azalera erabilgarria:', 'Sup. Construida': 'Azalera eraikia', 'Sup. Construida:': 'Azalera eraikia:', 'Sup. Parcela': 'Lurzatia', 'Sup. Parcela:': 'Lurzatia:', 'Sup. Cocina': 'Sukaldearen azalera', 'Sup. Salón': 'Egongelaren azalera',
    'Detalle': 'Xehetasunak', 'Vistas': 'Bistak', 'Vistas:': 'Bistak:', 'Al mar': 'Itsasora', 'A la montaña': 'Mendira', 'A la piscina': 'Igerilekura', 'Al canal': 'Kanalera', 'Al campo de golf': 'Golf-zelaira', 'Despejadas': 'Bista zabalak', 'Panorámicas': 'Panoramikoak', 'Impresionantes': 'Ikusgarriak',
    'Tipo de calefacción': 'Berogailua', 'Tipo de calefacción:': 'Berogailua:', 'Eléctrica': 'Elektrikoa', 'A gas': 'Gasekoa', 'A gas - Individual': 'Gasekoa, banakakoa', 'Radiante': 'Zoru erradiatzailea', 'Solar': 'Eguzki-energia', 'Otro': 'Bestelakoa',
    'Obra Nueva': 'Obra berria', '1ª línea de mar': 'Itsasoaren ondoan', 'De entidad financiera': 'Banku batena', 'Amueblado': 'Altzariekin', 'Semi-Amueblado': 'Altzari batzuekin', 'Piscina': 'Igerilekua', 'Piscina:': 'Igerilekua:', 'Garaje': 'Garajea', 'Parking': 'Aparkalekua', 'Trastero': 'Trastelekua', 'Chimenea': 'Tximinia', 'Aire acondicionado': 'Aire girotua', 'Ascensor': 'Igogailua', 'Ascensor:': 'Igogailua:', 'Con amarre': 'Amarralekuarekin', 'Con tour virtual': 'Bisita birtualarekin', 'Con terraza': 'Terrazarekin', 'Admite mascotas': 'Animaliak onartzen dira', 'Domótica': 'Domotika', 'Comunitaria': 'Komunitatekoa', 'Comunitario': 'Komunitatekoa', 'Privada': 'Pribatua', 'Privado': 'Pribatua', 'Climatizada': 'Klimatizatua',
    'Precio': 'Prezioa', 'Precio:': 'Prezioa:', 'Precio*': 'Prezioa*', 'Precio rebajado': 'Prezio beheratua', 'Precio rebajado:': 'Prezio beheratua:', 'Fecha de publicación': 'Argitaratze-data', 'Fecha de publicación:': 'Argitaratze-data:', 'Indiferente': 'Berdin da', 'Santurtzi (Indiferente)': 'Santurtzi osoa', 'Mes actual': 'Hilabete honetan', 'Últimos 7 días': 'Azken 7 egunetan', 'Últimas 48h': 'Azken 48 orduetan',
    'Ven a vernos a la oficina': 'Etorri gure bulegora',
    'Vendemos y alquilamos pisos, locales, garajes y trasteros en Santurtzi. Llevamos más de 30 años en la intermediación inmobiliaria.': 'Santurtziko pisuak, lokalak, garajeak eta trastelekuak saldu eta alokatzen ditugu. 30 urte baino gehiago daramatzagu higiezinen bitartekaritzan.',
    'Oficina': 'Bulegoa', 'Teléfono': 'Telefonoa', 'Teléfono*': 'Telefonoa*', 'Escríbenos': 'Idatzi guri', 'Contactar': 'Jarri harremanetan', 'Foto de portada:': 'Azaleko argazkia:', ', recortada': ', moztua',
    'Exclusiva': 'Esklusiban', 'Ver el piso': 'Ikusi pisua', 'Ver el garaje': 'Ikusi garajea', 'Ver el local': 'Ikusi lokala', 'Ver el trastero': 'Ikusi trastelekua', 'Ver el inmueble': 'Ikusi higiezina',
    'Suscríbase aquí a nuestra lista de correos y será el primero en recibir nuestras noticias.': 'Eman izena eta jaso gure berriak beste inork baino lehen.', 'Tu correo electrónico': 'Zure helbide elektronikoa', 'Enviar': 'Bidali', 'Borrar': 'Garbitu',
    'Acepto la política de privacidad y normas de uso de': 'Pribatutasun-politika eta erabilera-arauak onartzen ditut:', 'Acepto recibir información comercial de': 'Informazio komertziala jaso nahi dut:',
    'Avisos legales': 'Lege-oharrak', '| Avisos legales': '| Lege-oharrak', 'Hecho con': 'Egilea:', 'Software inmobiliario': 'Higiezinen softwarea',
    'Aviso de cookies': 'Cookieen oharra', 'Estas tecnologías pueden recopilar información sobre tu navegación, preferencias e interacciones con nuestra web para las finalidades indicadas.': 'Helburu horietarako, zure nabigazioari, lehentasunei eta webgunearen erabilerari buruzko datuak jaso ditzakete.', 'Utilizamos cookies propias y de terceros para garantizar el correcto funcionamiento de nuestra web, analizar la navegación y medir la audiencia, así como personalizar contenidos y anuncios en función de tus preferencias y hábitos de navegación.': 'Geure cookieak eta hirugarrenenak erabiltzen ditugu webguneak ondo funtziona dezan, nabigazioa aztertzeko, bisitak neurtzeko eta edukiak eta iragarkiak zure lehentasunetara egokitzeko.', 'Puede conocer la información completa sobre el uso de las cookies, su configuración, origen, finalidad y derechos en nuestra': 'Informazio osoa hemen duzu:', 'Política de Cookies': 'Cookie-politika', 'Estrictamente necesarias': 'Ezinbestekoak', 'Funcionales': 'Funtzionalak', 'Analíticas': 'Analitikoak', 'Marketing': 'Marketina', 'Aceptar todas': 'Onartu guztiak', 'Rechazar todo': 'Baztertu guztiak', 'Guardar': 'Gorde',
    'Ordenar por': 'Ordenatu', 'Baratos primero': 'Merkeenak lehenengo', 'De lujo primero': 'Garestienak lehenengo', 'Menos dorm. primero': 'Logela gutxienekoak lehenengo', 'Más dorm. primero': 'Logela gehienekoak lehenengo', 'Pequeños primero': 'Txikienak lehenengo', 'Grandes primero': 'Handienak lehenengo', 'Fotos:': 'Argazkiak:', 'Fotos': 'Argazkiak', 'Con más fotos primero': 'Argazki gehienekoak lehenengo', 'Con menos fotos primero': 'Argazki gutxienekoak lehenengo', 'Zona:': 'Auzoa:', 'Zona': 'Auzoa', 'Zona*': 'Auzoa*', 'Han bajado más': 'Gehien jaitsi direnak', 'Han bajado menos': 'Gutxien jaitsi direnak',
    'Listado': 'Zerrenda', 'Mapa': 'Mapa', 'Ref': 'Erref.', 'Filtrar resultados': 'Iragazi emaitzak', 'Tipo de obra:': 'Obra mota:', 'Segunda mano': 'Bigarren eskukoa', 'Oportunidad': 'Aukera ona', 'Interesante': 'Interesgarria', 'Urge': 'Presakoa', 'Vendido': 'Salduta', 'Reservado': 'Erreserbatuta', 'Novedad': 'Berria', 'Inversores': 'Inbertitzaileentzat', 'Negociable': 'Negoziagarria',
    'ALERTA EN TU EMAIL': 'Jaso abisuak posta elektronikoan', 'Recibe en tu email más resultados relacionados con esta búsqueda.': 'Bilaketa honekin bat datozen etxe berriak posta elektronikoz bidaliko dizkizugu.', 'Crear Alerta': 'Sortu abisua',
    'Imprimir página': 'Inprimatu orria', 'Simulador de Hipotecas': 'Hipoteka-simulagailua', 'Presentación Multimedia': 'Argazki-aurkezpena', 'Certificación energética:': 'Energia-ziurtagiria:', 'Certificación energética': 'Energia-ziurtagiria', 'Certificación energética (consumo):': 'Energia-ziurtagiria (kontsumoa):', 'Certificación energética (emisiones):': 'Energia-ziurtagiria (isuriak):',
    'Piso': 'Pisua', 'Local comercial': 'Lokala', 'Garaje / Parking': 'Garajea', 'Provincia:': 'Lurraldea:', 'Planta:': 'Solairua:', 'Planta': 'Solairua', 'Exterior:': 'Kanpora begira:', 'Sí': 'Bai', 'No': 'Ez', 'Cocina:': 'Sukaldea:', 'Independiente - Equipada': 'Bereizia, ekipatua', 'Terraza:': 'Terraza:', 'No Acristalada': 'Beirateria gabe', 'Acristalada': 'Beirateriarekin', 'Calentador de agua:': 'Ur-berogailua:', 'Gas natural - Individual': 'Gas naturala, banakakoa', 'Suelo del inmueble:': 'Zorua:', 'Parquet': 'Parketa', 'Puerta blindada:': 'Ate blindatua:', 'Puerta blindada': 'Ate blindatua', 'Armarios empotrados:': 'Horma-armairuak:', 'Doble acristalamiento:': 'Beira bikoitza:', 'ITE aprobada:': 'EIT onartua:', 'Ventanas:': 'Leihoak:', 'Tipo de ventanas:': 'Leiho mota:', 'Oscilobatiente': 'Oszilobatienteak', 'Persianas:': 'Pertsianak:',
    'Más información': 'Informazio gehiago', 'Si desea más información de este inmueble, complete los datos a continuación.': 'Informazio gehiago nahi baduzu, bete datu hauek eta zurekin jarriko gara harremanetan.', 'Nombre': 'Izena', 'Nombre*': 'Izena*', 'E-mail': 'Posta elektronikoa', 'E-mail*': 'Posta elektronikoa*', 'Email': 'Posta elektronikoa', 'Comentarios': 'Iruzkinak', 'También puede llamarnos al:': 'Nahiago baduzu, deitu:', 'Propiedades similares': 'Antzeko higiezinak',
    'Introducción de datos': 'Datuak', 'Importe del Inmueble:': 'Higiezinaren prezioa:', 'Importe de Entrada:(si requiere):*': 'Sarrera (hala badagokio):*', 'Valor de su vivienda a cambio:(si requiere):*': 'Trukean emandako etxearen balioa (hala badagokio):*', 'Interés Anual:': 'Urteko interesa:', 'Plazo de Amortización:': 'Epea:', '* Campo requerido': '* Nahitaezko eremua', 'Resultado': 'Emaitza', 'Importe a Financiar:': 'Finantzatu beharrekoa:', 'Cuota mensual:': 'Hileko kuota:', 'Número de Recibos:': 'Ordainagiri kopurua:', 'Total a Pagar:': 'Guztira ordaintzekoa:', 'Calcular': 'Kalkulatu',
    'Estamos en la calle Genaro Oraá, 6, en Santurtzi. Llámanos al 944 838 066 o escríbenos por WhatsApp al 607 742 247.': 'Santurtzin gaude, Genaro Oraa kaleko 6an. Deitu 944 838 066 telefonora edo idatzi WhatsAppez: 607 742 247.',
    'Déjanos tus datos y te llamamos. Llevamos más de 30 años en la intermediación inmobiliaria.': 'Utzi zure datuak eta deituko dizugu. 30 urte baino gehiago daramatzagu higiezinen bitartekaritzan.', '¿Qué quieres hacer?': 'Zer egin nahi duzu?', 'Dirección del piso o local': 'Pisuaren edo lokalaren helbidea', '¿Algo más? (opcional)': 'Besterik? (aukerakoa)', 'Quiero que me llaméis': 'Deitu niri',
    'Si prefieres darnos ya todos los detalles, rellena este formulario. Los campos marcados con * son obligatorios.': 'Xehetasun guztiak orain eman nahi badizkiguzu, bete galdetegi hau. Izartxoa (*) duten eremuak nahitaezkoak dira.',
    'Sobre nosotros': 'Guri buruz', 'Datos Personales': 'Zure datuak', 'Localización del inmueble': 'Non dagoen', 'Dirección*': 'Helbidea*', 'Número *': 'Zenbakia *', 'Bloque': 'Blokea', 'Puerta': 'Atea', 'Entresuelo': 'Solairuartea', 'Bajo': 'Behea', 'Código postal *': 'Posta-kodea *', 'Calle': 'Kalea', 'Avenida': 'Hiribidea', 'Plaza': 'Plaza', 'Paseo': 'Pasealekua', 'Camino': 'Bidea', 'Carretera': 'Errepidea', 'Barrio': 'Auzoa', 'Parque': 'Parkea', 'Travesía': 'Zeharkalea', 'Grupo': 'Etxe multzoa',
    'Traspaso': 'Eskualdaketa', 'Alquiler opción a compra': 'Alokairua, erosteko aukerarekin', 'Permuta': 'Trukea', 'Alquiler vacacional': 'Oporretako alokairua', 'Apartamentos': 'Apartamentuak', 'Áticos': 'Atikoak', 'Casas / Chalets': 'Etxeak / Txaletak', 'Casas adosadas': 'Etxe atxikiak', 'Casas de campo': 'Landetxeak', 'Casas de pueblo': 'Herriko etxeak', 'Dúplex': 'Duplexak', 'Edificios': 'Eraikinak', 'Estudios': 'Estudioak', 'Fincas rústicas': 'Landa-finkak', 'Hoteles': 'Hotelak', 'Naves': 'Nabeak', 'Oficinas': 'Bulegoak', 'Parcelas': 'Lurzatiak', 'Solares Urbanos': 'Hiri-orubeak', 'Triplex': 'Triplexak', 'Villas de Lujo': 'Luxuzko etxeak',
    'Añadir más datos del piso (opcional)': 'Gehitu pisuaren datu gehiago (aukerakoa)', 'Ocultar los datos opcionales': 'Ezkutatu aukerako datuak', 'Año Construcción': 'Eraikitze-urtea', 'Año Reforma': 'Berritze-urtea', 'Terraza': 'Terraza', 'Jardín': 'Lorategia', 'Reformado': 'Berritua', 'Orientación': 'Orientazioa', 'Norte': 'Iparra', 'Noreste': 'Ipar-ekialdea', 'Este': 'Ekialdea', 'Sureste': 'Hego-ekialdea', 'Sur': 'Hegoa', 'Suroeste': 'Hego-mendebaldea', 'Oeste': 'Mendebaldea', 'Noroeste': 'Ipar-mendebaldea', 'Numerado': 'Zenbakiduna', 'No numerado': 'Zenbakirik gabe', 'Fotos (Máximo 1MB cada una, máximo 10 fotos)': 'Argazkiak (gehienez 10, bakoitza 1 MB baino txikiagoa)',
    'Empieza a escribir 3 letras de Población': 'Idatzi herriaren lehen 3 hizkiak', 'nombre@correo.com': 'izena@posta.eus'
  };
  var EN = {
    'Ir al contenido': 'Skip to content', 'Tu correo electrónico': 'Your e-mail address', 'Elige al menos un criterio para activar la búsqueda.': 'Choose at least one option to start the search.',
    'Ocultar los datos opcionales': 'Hide optional details', 'Añadir más datos del piso (opcional)': 'Add more details about the property (optional)', 'Rechazar todo': 'Reject all',
    '¿Vendes o alquilas?': 'Selling or letting?', 'Do you want to sell or rent?': 'Selling or letting?', 'Company info': 'About us', 'Properties': 'Search', 'more': 'View property',
    'Déjanos tus datos y te llamamos. Llevamos más de 30 años en la intermediación inmobiliaria.': 'Leave us your details and we will call you. We have been in the property business for over 30 years.',
    '¿Qué quieres hacer?': 'What would you like to do?', 'Vender': 'Sell', 'Alquilar': 'Let', 'Dirección del piso o local': 'Address of the property', '¿Algo más? (opcional)': 'Anything else? (optional)', 'Quiero que me llaméis': 'Call me back',
    'Si prefieres darnos ya todos los detalles, rellena este formulario. Los campos marcados con * son obligatorios.': 'If you would rather give us all the details now, fill in this form. Fields marked with * are required.',
    'Indique la referencia': 'Enter the reference number', 'Indique el tipo de operación': 'Choose sale or rent', 'Indique el tipo de inmueble': 'Choose a type of property', 'Seleccione al menos 1 población': 'Choose at least one town', 'Indique el número de dormitorios': 'Choose the number of bedrooms', 'España': 'Spain'
  };
  var SON = { 'Pisos': 'Pisuak', 'Trasteros': 'Trastelekuak', 'Locales comerciales': 'Lokalak', 'Garajes / Parkings': 'Garajeak', 'Piso': 'Pisua', 'Trastero': 'Trastelekua', 'Local comercial': 'Lokala', 'Garaje / Parking': 'Garajea' };
  var EN_INGLES = /^\/gb(\/|$)/.test(location.pathname);
  // Al pasar de euskera a inglés, Google seguía traduciendo: se olvida su elección
  function olvida() {
    ['', '; domain=' + location.hostname, '; domain=.' + location.hostname, '; domain=.' + location.hostname.replace(/^www\./, '')].forEach(function (d) {
      document.cookie = 'googtrans=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + d;
    });
  }
  if (EN_INGLES && !/googtrans/.test(location.hash) && /googtrans=/.test(document.cookie)) olvida();
  function enEuskera() {
    return !EN_INGLES && (/googtrans\([a-z]+\|eu\)/.test(decodeURIComponent(location.hash)) || /googtrans=\/[a-z]+\/eu/.test(decodeURIComponent(document.cookie)));
  }
  function aEuskera(t) {
    if (Object.prototype.hasOwnProperty.call(EU, t)) return EU[t];
    var m, z = function (x) { return EU[x] || EU['Zona ' + x] || x; }, en = function (p) { return p === 'Santurtzi' ? 'Santurtzin' : p === 'Portugalete' ? 'Portugaleten' : p; };
    if ((m = t.match(/^Mostrando (\d+) a (\d+) de (\d+)$/))) return m[3] + ' emaitzatik ' + m[1] + '-' + m[2];
    if ((m = t.match(/^>=\s*(\d+)\s*Habitaciones$/))) return m[1] + ' logela edo gehiago';
    if ((m = t.match(/^(\d+) años$/))) return m[1] + ' urte';
    if ((m = t.match(/^Precio: ([\d.]+)\s*€$/))) return 'Prezioa: ' + m[1] + ' €';
    if ((m = t.match(/^(.+) en (venta|alquiler) en (Zona .+) \((\w+)\)$/)) && SON[m[1]]) return SON[m[1]] + ' ' + (m[2] === 'venta' ? 'salgai' : 'alokairuan') + ': ' + z(m[3]) + ' (' + m[4] + ')';
    if ((m = t.match(/^(.+) en (venta|alquiler) en (\w+)$/)) && SON[m[1]]) return SON[m[1]] + ' ' + (m[2] === 'venta' ? 'salgai' : 'alokairuan') + ' ' + en(m[3]);
    if ((m = t.match(/^(.+) en (Santurtzi|Portugalete)$/)) && SON[m[1]]) return SON[m[1]] + ' ' + en(m[2]);
    if ((m = t.match(/^(.+) en (Santurtzi|Portugalete), (.+), (venta|alquiler)$/)) && SON[m[1]]) return SON[m[1]] + ' ' + en(m[2]) + ', ' + z(m[3]) + ', ' + (m[4] === 'venta' ? 'salgai' : 'alokairuan');
    return null;
  }
  function idiomas() {
    // Desde la versión inglesa, el euskera se pedía traduciendo del inglés
    if (EN_INGLES) {
      var es = document.querySelector('link[hreflang="es"]');
      var base = es ? new URL(es.href, location.href).pathname : location.pathname.replace(/^\/gb/, '') || '/';
      document.querySelectorAll('#idiomas a').forEach(function (a) {
        if (/googtrans/.test(a.getAttribute('href') || '')) a.setAttribute('href', base + '#googtrans(es|eu)');
      });
      document.querySelectorAll('a[href="/contact/#vender"]').forEach(function (a) { a.setAttribute('href', '/gb/contact/#vender'); });
    }
    var eu = enEuskera();
    if (!eu && !EN_INGLES) return;
    var tr = eu ? aEuskera : function (t) { return Object.prototype.hasOwnProperty.call(EN, t) ? EN[t] : null; };
    var YA = {}; if (eu) Object.keys(EU).forEach(function (k) { YA[EU[k]] = 1; });   // textos ya en euskera que Inmoweb copia a otro sitio
    var fija = function (e) { if (eu) { e.setAttribute('translate', 'no'); e.classList.add('notranslate'); e.setAttribute('lang', 'eu'); } };
    var nodo = function (n) {
      var p = n.parentElement;
      if (!p || /^(SCRIPT|STYLE|TEXTAREA)$/.test(p.tagName) || p.getAttribute('lang') === 'eu' || (eu && p.closest('#idiomas'))) return;
      var t = n.textContent.replace(/\s+/g, ' ').trim(), v = t && tr(t);
      if (!v) { if (eu && YA[t] && p.children.length === 0) fija(p); return; }
      var nuevo = n.textContent.replace(/^(\s*)[\s\S]*?(\s*)$/, '$1') + v + (/\s$/.test(n.textContent) ? ' ' : '');
      if (!eu || p.tagName === 'OPTION' || (p.children.length === 0 && p.childNodes.length === 1)) { n.textContent = nuevo; fija(p); return; }
      var s = document.createElement('span'); s.textContent = nuevo; fija(s); p.replaceChild(s, n);
    };
    var pasa = function (raiz) {
      if (raiz.nodeType === 3) return nodo(raiz);
      if (raiz.nodeType !== 1) return;
      var w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT), l = [], n;
      while ((n = w.nextNode())) l.push(n);
      l.forEach(nodo);
      [raiz].concat([].slice.call(raiz.querySelectorAll('[placeholder],[aria-label],[data-noprice],[data-pricefrom]'))).forEach(function (e) {
        ['placeholder', 'aria-label', 'data-noprice'].forEach(function (k) { var v = e.getAttribute && e.getAttribute(k), x = v && tr(v.trim()); if (x) e.setAttribute(k, x); });
        if (eu && e.getAttribute && e.getAttribute('data-pricefrom') === 'Precio hasta') e.setAttribute('data-pricefrom', 'Gehienez');
      });
    };
    var emp = eu && /^\/aboutus\/?$/.test(location.pathname) && document.querySelector('#seccionInterna .texto, #content .texto');
    if (emp) {
      var ps = emp.querySelectorAll('p'), tx = ['Santurtziko higiezinekin egiten dugu lan: etxebizitzak, lokalak, garajeak, trastelekuak eta solairuarteak saldu eta alokatzen ditugu.', '30 urte baino gehiago daramatzagu lanean, eta horrek ondo ezagutarazi digu herriko merkatua. Lan txukuna eta zerbitzu ona: hori da gure konpromisoa.', 'Bezero bakoitzak bere beharrak ditu, eta horietara egokitzen gara.'];
      var conTexto = [].filter.call(ps, function (x) { return x.textContent.trim() && !x.querySelector('img'); });
      if (conTexto.length === 3) conTexto.forEach(function (x, i) { x.textContent = tx[i]; fija(x); });
    }
    // El menú de idiomas: Google leía «es» como el verbo y no había forma de volver al castellano
    var li = eu && document.getElementById('idiomas');
    if (li) {
      li.querySelectorAll('a').forEach(function (a) {
        if (!/googtrans/.test(a.getAttribute('href') || '')) return;
        a.setAttribute('href', location.pathname);
        a.addEventListener('click', function (e) {
          e.preventDefault(); e.stopPropagation(); olvida();
          // Sin «glan» en la dirección: con él, Google traduce la página al gallego
          var s = location.search.replace(/([?&])glan=[^&]*&?/, '$1').replace(/[?&]$/, '');
          history.replaceState(null, '', location.pathname + s);
          location.reload();
        }, true);
      });
      var w0 = document.createTreeWalker(li, NodeFilter.SHOW_TEXT), nn, todos = [], IDI = { es: 'eu', eu: 'es', gb: 'en', 'Español': 'Euskara', 'Euskera': 'Gaztelania', 'English': 'Ingelesa' };
      while ((nn = w0.nextNode())) todos.push(nn);
      todos.forEach(function (x) { var k = x.textContent.trim(); if (IDI[k]) x.textContent = x.textContent.replace(k, IDI[k]); });
      fija(li);
    }
    pasa(document.body);
    document.querySelectorAll('.globalSelector[aria-label], input[aria-label], select[aria-label]').forEach(fija);
    var h = { '/': 'Higiezinen agentzia Santurtzin | Txitxarra', '/contact/': 'Kontaktua | Txitxarra, Santurtzi', '/aboutus/': 'Enpresa | Txitxarra, Santurtzi' }[location.pathname];
    if (document.body.classList.contains('txx-vender')) h = eu ? 'Saldu edo alokatu nahi duzu? | Txitxarra, Santurtzi' : 'Selling or letting? | Txitxarra, Santurtzi';
    else if (!eu) h = null;
    if (eu && !h) h = aEuskera(document.title.trim()) || document.title;
    if (h) {
      document.title = h;
      var ti = document.querySelector('title'), veces = 0;
      if (eu && ti) { fija(ti); new MutationObserver(function () { if (document.title !== h && veces++ < 5) document.title = h; }).observe(ti, { childList: true, characterData: true, subtree: true }); }
    }
    new MutationObserver(function (ms) { ms.forEach(function (m) { [].forEach.call(m.addedNodes, pasa); }); }).observe(document.body, { childList: true, subtree: true });
  }

  /* ------------------------------------------------------------------
     5f. ENLACES ÚTILES: teléfono que llama y dirección que abre el mapa
     ------------------------------------------------------------------ */
  var MAPA = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Inmobiliaria Txitxarra, Calle Genaro Oraá 6, 48980 Santurtzi');
  function pulsables() {
    document.querySelectorAll('.tlf').forEach(function (e) {
      if (e.querySelector('a') || e.closest('a')) return;
      var n = e.textContent.replace(/\D/g, '');
      if (!/^[679]\d{8}$/.test(n)) return;
      var a = document.createElement('a');
      a.href = 'tel:+34' + n;
      while (e.firstChild) a.appendChild(e.firstChild);
      e.appendChild(a);
    });
    var abre = { es: 'Ver en Google Maps', en: 'See on Google Maps', eu: 'Ikusi Google Mapsen' }[idioma()];
    var envuelve = function (caja, nodos) {
      var a = document.createElement('a');
      a.href = MAPA; a.target = '_blank'; a.rel = 'noopener'; a.className = 'txx-mapa'; a.title = abre;
      caja.insertBefore(a, nodos[0]);
      nodos.forEach(function (n) { a.appendChild(n); });
    };
    var pie = document.querySelector('#datosContactoFooter .direccion > div');
    if (pie && !pie.querySelector('a')) envuelve(pie, [].slice.call(pie.childNodes));
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), l = [], n;
    while ((n = w.nextNode())) if (/Genaro Ora/.test(n.textContent) && n.textContent.trim().length < 60) l.push(n);
    l.forEach(function (t) { if (!t.parentElement.closest('a,script,style,option,title')) envuelve(t.parentElement, [t]); });
  }

  /* ------------------------------------------------------------------
     5g. UN H1 POR PÁGINA
     La empresa, Contacto, Vendes o alquilas y los legales solo traían H2.
     ------------------------------------------------------------------ */
  function titulares() {
    if (document.querySelector('h1')) return;
    var h = document.querySelector('#seccionInterna > h2, #contacto > h2, #content article > h2');
    if (!h) return;
    var n = document.createElement('h1');
    n.className = (h.className + ' txx-h1').trim();
    while (h.firstChild) n.appendChild(h.firstChild);
    h.parentNode.replaceChild(n, h);
  }

  /* ------------------------------------------------------------------
     5h. COMPRAR Y ALQUILAR CON LA MISMA ESTRUCTURA, Y MENÚ «POR ZONAS»
     Los enlaces salen del menú de Inmoweb: si entra un tipo o una zona
     nueva, aparece sola. Las direcciones son las limpias (…-24-1-03534.html),
     que son las que llevan su propia canónica.
     ------------------------------------------------------------------ */
  function idioma() { return EN_INGLES ? 'en' : enEuskera() ? 'eu' : 'es'; }
  var TIPOS = {
    24: { es: 'Pisos', en: 'Flats', eu: 'Pisuak' }, 10: { es: 'Locales', en: 'Commercial premises', eu: 'Lokalak' },
    11: { es: 'Garajes', en: 'Garages', eu: 'Garajeak' }, 12: { es: 'Trasteros', en: 'Storage rooms', eu: 'Trastelekuak' }
  };
  var ORDEN = ['24', '10', '11', '12'];
  var TODO = {
    es: { 1: '/inmuebles-en-venta-en-santurtzi-0-1-03534.html', 2: '/inmuebles-en-alquiler-en-santurtzi-0-2-03534.html' },
    en: { 1: '/gb/properties-for-sale-in-santurtzi-0-1-03534.html', 2: '/gb/properties-for-rent-in-santurtzi-0-2-03534.html' }
  };
  TODO.eu = TODO.es;
  var RUTA = /-(\d+)-([12])(?:-(0\d+)(?:-(\d+)-[^\/]*)?)?\.html$/;
  // Lee el menú de Inmoweb: { 1: [{ tipo, url, nombre, zonas: [{ nombre, url }] }], 2: […] }
  function catalogo() {
    var g = idioma(), r = { 1: [], 2: [] }, por = {};
    document.querySelectorAll('#operationList a[href$=".html"]').forEach(function (a) {
      var ruta = new URL(a.href, location.href).pathname, m = ruta.match(RUTA);
      if (!m) return;
      var k = m[2] + '-' + m[1], t = por[k];
      if (!t) {
        t = por[k] = { tipo: m[1], nombre: (TIPOS[m[1]] || {})[g] || a.textContent.trim(), url: ruta, zonas: [] };
        r[m[2]].push(t);
      }
      if (!m[3]) { t.general = ruta; return; }
      if (m[3] === '03534') t.url = (t.general || ruta).replace(/-(\d+)-([12])\.html$/, (g === 'en' ? '-in' : '-en') + '-santurtzi-$1-$2-03534.html');
      if (m[3] === '03534' && !m[4]) return;
      var x = a.textContent.replace(/\s+/g, ' ').trim(), z = x.match(/Zona (.+?) ?\(/), nom = z ? z[1].replace(/\/ /, ' / ') : x.replace(/^.* (?:en|in) /, '');
      if (g === 'eu' && z) nom = EU['Zona ' + z[1]] || nom;
      t.zonas.push({ nombre: nom, url: ruta });
    });
    [1, 2].forEach(function (o) {
      r[o].sort(function (a, b) { return (ORDEN.indexOf(a.tipo) + 9) % 9 - (ORDEN.indexOf(b.tipo) + 9) % 9; });
      r[o].forEach(function (t) { t.zonas.sort(function (a, b) { return a.nombre.localeCompare(b.nombre, 'es'); }); });
    });
    return r;
  }
  function crea(et, clase, texto, url) {
    var e = document.createElement(et);
    if (clase) e.className = clase;
    if (texto) e.textContent = texto;
    if (url) e.setAttribute('href', url);
    return e;
  }
  function fijaEu(e) { if (idioma() === 'eu') { e.setAttribute('translate', 'no'); e.setAttribute('lang', 'eu'); e.classList.add('notranslate'); } }

  function zonas(cat) {
    var nl = document.getElementById('navLinks'), ol = document.getElementById('operationList'), nav = document.querySelector('#navegacion nav');
    if (!nl || !ol || !nav || !(cat[1].length + cat[2].length)) return;
    var T = { es: ['Por zonas', 'En venta', 'En alquiler', 'Ver todo en venta', 'Ver todo en alquiler'], en: ['By area', 'For sale', 'For rent', 'See everything for sale', 'See everything for rent'], eu: ['Auzoka', 'Salgai', 'Alokairuan', 'Ikusi salgai dagoen guztia', 'Ikusi alokairuan dagoen guztia'] }[idioma()];
    var panel = crea('div', 'txx-zonas'), li = crea('li', 'txx-zonas-li'), b = crea('button', 'txx-zonas-b', T[0]);
    panel.id = 'txx-zonas'; b.type = 'button';
    b.setAttribute('aria-controls', 'txx-zonas'); b.setAttribute('aria-expanded', 'false');
    [1, 2].forEach(function (o) {
      if (!cat[o].length) return;
      var s = crea('div', 'txx-zonas-op'), cab = crea('div', 'txx-zonas-cab'), cols = crea('div', 'txx-zonas-cols');
      cab.appendChild(crea('p', '', T[o])); cab.appendChild(crea('a', '', T[o + 2], TODO[idioma()][o]));
      cat[o].forEach(function (t) {
        var c = crea('div', 'txx-zonas-col'), u = crea('div', 'txx-zonas-lista');
        c.appendChild(crea('a', 'txx-zonas-tipo', t.nombre, t.url));
        t.zonas.forEach(function (z) { u.appendChild(crea('a', '', z.nombre, z.url)); });
        c.appendChild(u); cols.appendChild(c);
      });
      s.appendChild(cab); s.appendChild(cols); panel.appendChild(s);
    });
    fijaEu(panel); fijaEu(b);
    li.appendChild(b);
    var des = nl.children[2] && nl.children[2].nextSibling;
    nl.insertBefore(li, des || null);
    ol.classList.add('txx-oculta');
    var movil = window.matchMedia('(max-width:767px)');
    var sitio = function () { (movil.matches ? li : nav).appendChild(panel); };
    var pon = function (v) { panel.classList.toggle('txx-abierto', v); li.classList.toggle('txx-abierto', v); b.setAttribute('aria-expanded', String(v)); };
    sitio();
    if (movil.addEventListener) movil.addEventListener('change', function () { pon(false); sitio(); });
    b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); pon(!panel.classList.contains('txx-abierto')); });
    document.addEventListener('click', function (e) { if (!panel.contains(e.target) && !li.contains(e.target)) pon(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && panel.classList.contains('txx-abierto')) { pon(false); b.focus(); } });
  }

  function listados(cat) {
    var h1 = document.querySelector('.headerPage h1');
    if (!h1) return;
    var g = idioma(), q = new URLSearchParams(location.search), m = location.pathname.match(RUTA);
    var op = m ? m[2] : q.get('id_tipo_operacion'), tipo = m ? m[1] : '0', limpia = !!m;
    if (op !== '1' && op !== '2') return;
    if (!m) { limpia = true; q.forEach(function (v, k) { if (v && !/^(id_tipo_operacion|od|modo|p|pag|page|glan)$/.test(k)) limpia = false; }); }
    // Pestañas de tipo: las mismas en Comprar y en Alquilar
    var nav = crea('nav', 'txx-tipos');
    nav.setAttribute('aria-label', { es: 'Tipo de inmueble', en: 'Type of property', eu: 'Higiezin mota' }[g]);
    var pest = function (nom, url, on) { var a = crea('a', on ? 'txx-activa' : '', nom, url); if (on) a.setAttribute('aria-current', 'page'); nav.appendChild(a); };
    pest({ es: 'Todo', en: 'All', eu: 'Guztiak' }[g], TODO[g][op], limpia && tipo === '0');
    cat[op].forEach(function (t) { pest(t.nombre, t.url, limpia && tipo === t.tipo); });
    cat[op].forEach(function (t) {
      t.zonas.forEach(function (z) {
        var f = z.url.match(RUTA);
        if (f[3] !== '03534') pest({ es: t.nombre + ' en ', en: t.nombre + ' in ', eu: t.nombre + ': ' }[g] + z.nombre, z.url, m && m[3] === f[3]);
      });
    });
    var act = nav.querySelectorAll('.txx-activa');
    if (act.length > 1) { act[0].classList.remove('txx-activa'); act[0].removeAttribute('aria-current'); }
    fijaEu(nav);
    var cab = h1.closest('.headerPage');
    cab.appendChild(nav);
    document.body.classList.add('txx-listado');
    if (!limpia) return;
    // Titular, título y descripción con lo que la gente busca
    var ori = h1.textContent.replace(/\s+/g, ' ').trim(), t = ori, todo = tipo === '0';
    // Inmoweb dice «Pisos en venta en Zona Mamariga», sin el municipio
    if (m && m[4] && m[3] === '03534' && !/Santurtzi/.test(ori)) ori += ' (Santurtzi)';
    t = ori;
    if (todo) t = {
      es: { 1: 'Pisos, locales y garajes en venta en Santurtzi', 2: 'Pisos y locales en alquiler en Santurtzi' },
      en: { 1: 'Flats, premises and garages for sale in Santurtzi', 2: 'Flats and premises for rent in Santurtzi' },
      eu: { 1: 'Santurtziko pisuak, lokalak eta garajeak salgai', 2: 'Santurtziko pisuak eta lokalak alokairuan' }
    }[g][op];
    else if (g === 'eu') t = aEuskera(ori) || ori;
    else t = ori.replace('Garajes / Parkings', 'Garajes').replace(/Zona Centro \(Santurtzi\)/, g === 'en' ? 'central Santurtzi' : 'el centro de Santurtzi').replace(/Zona (.+?) ?\((.+)\)/, '$1, $2').replace(/\/ /g, ' / ');
    h1.textContent = t; fijaEu(h1);
    document.title = t + ' | Inmobiliaria Txitxarra';
    var d = document.querySelector('meta[name="description"]');
    if (d && g !== 'eu') d.setAttribute('content', t + (g === 'en' ? '. Photos, prices and floor area. Inmobiliaria Txitxarra, estate agents at Calle Genaro Oraá 6. Tel. 944 838 066.' : '. Fotos, precio y metros de cada uno. Inmobiliaria Txitxarra, en la calle Genaro Oraá, 6. Tel. 944 838 066.'));
  }

  /* ------------------------------------------------------------------
     5i. WHATSAPP CON CONTEXTO
     Inmoweb solo mandaba la dirección de la página.
     ------------------------------------------------------------------ */
  var TEL = '+34944838066', WA = '34607742247';
  function referencia() {
    var e = document.querySelector('#ficha .headerLeft p span');
    return e ? e.textContent.trim() : '';
  }
  function urlWa() {
    var g = idioma(), r = referencia(), u = location.origin + location.pathname;
    var t = r ? { es: 'Hola, me interesa el inmueble con referencia ' + r + ': ', en: 'Hello, I am interested in property ' + r + ': ', eu: 'Kaixo, ' + r + ' erreferentziako higiezina interesatzen zait: ' }[g]
      : { es: 'Hola, os escribo desde vuestra web: ', en: 'Hello, I am writing from your website: ', eu: 'Kaixo, zuen webgunetik idazten dizuet: ' }[g];
    return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(t + u);
  }
  function whatsapp() {
    var a = document.querySelector('#whatsapp_chat a');
    if (a) a.setAttribute('href', urlWa());
  }

  /* ------------------------------------------------------------------
     5j. FICHA: lo importante arriba, la descripción antes que la tabla
     y una barra con Llamar y WhatsApp en el móvil
     ------------------------------------------------------------------ */
  function datosFicha() {
    var d = {}, K = [['m2', /^(Sup\. Construida|Constructed area)/], ['util', /^(Sup\. Útil|Living area)/], ['hab', /^(Habitaciones|Bedrooms)/], ['ban', /^(Baños|Bathrooms)/], ['asc', /^(Ascensor|Lift|Elevator)/], ['pla', /^(Planta|Floor)$/]];
    document.querySelectorAll('#ficha .detallesFicha li strong').forEach(function (s) {
      var k = limpio(s.textContent), v = s.parentNode.textContent.replace(s.textContent, '').replace(/\s+/g, ' ').trim();
      K.forEach(function (x) { if (x[1].test(k) && v && !d[x[0]]) d[x[0]] = v; });
    });
    return d;
  }
  function tituloFicha(t) {
    var g = idioma(), m = t.match(g === 'en' ? /^(.+?) in ([^,]+?)(?:, (.+))?, for (sale|rent)$/ : /^(.+?) en ([^,]+?)(?:, (.+))?, (venta|alquiler)$/);
    if (!m) return t;
    var z = (m[3] || '').replace(/^Zona /, '').replace(/\/ /, ' / ');
    var donde = !z ? m[2] : z === 'Centro' ? (g === 'en' ? 'central ' : 'el centro de ') + m[2] : z + ', ' + m[2];
    return g === 'en' ? m[1].replace('Garage / Parking', 'Garage') + ' for ' + m[4] + ' in ' + donde : m[1].replace('Garaje / Parking', 'Garaje') + ' en ' + m[4] + ' en ' + donde;
  }
  function boton(clase, icono, texto, url) {
    var a = crea('a', clase, '', url), i = crea('i', 'fa ' + icono);
    i.setAttribute('aria-hidden', 'true'); a.appendChild(i); a.appendChild(document.createTextNode(' ' + texto));
    if (/^https/.test(url)) { a.target = '_blank'; a.rel = 'noopener'; }
    fijaEu(a);
    return a;
  }
  function ficha() {
    var f = document.getElementById('ficha'), cab = f && f.querySelector('.header'), h1 = f && f.querySelector('h1');
    if (!cab || !h1) return;
    var g = idioma(), d = datosFicha(), ori = limpio(h1.textContent), alq = /(alquiler|rent)$/.test(ori);
    document.body.classList.add('txx-ficha');
    // Titular y título como los busca la gente: «Piso en venta en Mamariga, Santurtzi»
    if (g === 'eu') document.title = (aEuskera(ori) || ori) + ' | Txitxarra';
    else {
      var t = tituloFicha(ori);
      h1.textContent = t;
      document.title = t + (d.hab ? ', ' + d.hab + (g === 'en' ? ' bedroom' + (d.hab === '1' ? '' : 's') : d.hab === '1' ? ' habitación' : ' habitaciones') : '') + (d.m2 || d.util ? ', ' + (d.m2 || d.util) : '') + ' | Txitxarra';
    }
    var pr = f.querySelector('.headerRight .precio');
    if (pr && pr.children.length === 0) pr.textContent = pr.textContent.replace(/^\s*(Precio|Price):\s*/, '').trim();
    // Datos clave
    var L = { es: { m2: 'construidos', util: 'útiles', hab: 'habitaciones', hab1: 'habitación', ban: 'baños', ban1: 'baño', asc: 'ascensor', pla: 'planta' }, en: { m2: 'built', util: 'usable', hab: 'bedrooms', hab1: 'bedroom', ban: 'bathrooms', ban1: 'bathroom', asc: 'lift', pla: 'floor' }, eu: { m2: 'eraikiak', util: 'erabilgarriak', hab: 'logela', hab1: 'logela', ban: 'bainugela', ban1: 'bainugela', asc: 'igogailua', pla: 'solairua' } }[g];
    var ul = crea('ul', 'txx-clave'), si = { Sí: 'Bai', No: 'Ez' };
    if (/^(bajo|ground floor|beheko solairua|behea)$/i.test((d.pla || '').trim())) d.pla = { es: 'Baja', en: 'Ground', eu: 'Behe' }[g] || d.pla;
    if (g === 'es' && /^(Sí|No)$/.test(d.asc)) d.asc = d.asc === 'No' ? 'Sin' : 'Con';
    ['m2', 'util', 'hab', 'ban', 'pla', 'asc'].forEach(function (k) {
      if (!d[k]) return;
      var li = crea('li'); li.appendChild(crea('strong', '', (g === 'eu' ? si[d[k]] || d[k] : d[k]).replace(' m²', '\u00a0m²')));
      li.appendChild(crea('span', '', d[k] === '1' && L[k + '1'] ? L[k + '1'] : L[k])); ul.appendChild(li);
    });
    fijaEu(ul);
    if (ul.children.length) cab.appendChild(ul);
    // Acciones: se pulsan las de Inmoweb, que quedan ocultas
    var ac = crea('div', 'txx-acciones'), T = { es: ['Calcular la hipoteca', 'Compartir', 'Imprimir', 'Ver como presentación'], en: ['Mortgage calculator', 'Share', 'Print', 'View as a slideshow'], eu: ['Kalkulatu hipoteka', 'Partekatu', 'Inprimatu', 'Ikusi aurkezpen gisa'] }[g];
    var acc = function (clase, texto, fn) { var b = crea('button', clase, texto); b.type = 'button'; fijaEu(b); b.addEventListener('click', fn); ac.appendChild(b); };
    var hip = document.getElementById('btnHipoteca'), imp = document.querySelector('#btnImprimir a'), pre = document.querySelector('.actionBar .presentation a');
    if (hip && !alq) acc('', T[0], function (e) { e.stopPropagation(); hip.click(); });
    if (navigator.share) acc('', T[1], function () { navigator.share({ title: document.title, url: location.origin + location.pathname }).catch(function () {}); });
    if (imp) acc('txx-solo-pc', T[2], function () { window.print(); });
    if (pre) { var a = crea('a', 'txx-solo-pc', T[3], pre.getAttribute('href')); a.target = '_blank'; a.rel = 'noopener'; fijaEu(a); ac.appendChild(a); }
    if (ac.children.length) cab.appendChild(ac);
    // Descripción: después de las fotos y sin los huecos de diez saltos de línea
    var fotos = f.querySelector('.groupTabs'), de = document.getElementById('descripcionFicha2');
    if (fotos && de) {
      fotos.parentNode.insertBefore(de, fotos.nextSibling);
      de.querySelectorAll('br').forEach(function (b) {
        var n = 0, x = b.previousSibling;
        while (x && (x.nodeName === 'BR' || (x.nodeType === 3 && !x.textContent.trim()))) { if (x.nodeName === 'BR') n++; x = x.previousSibling; }
        if (n >= 2 || !x) b.remove();
      });
    }
    // El visor de fotos se midió con el hueco antiguo
    var mide = function () {
      var a = f.querySelector('.fotorama'), b = a && a.querySelector('.fotorama__wrap');
      if (b && Math.abs(a.clientWidth - b.clientWidth) > 2) window.dispatchEvent(new Event('resize'));
    };
    [400, 1500].forEach(function (ms) { setTimeout(mide, ms); });
    window.addEventListener('load', function () { setTimeout(mide, 500); });
    // Contacto: botones encima del formulario y barra fija en el móvil
    var B = { es: ['Llamar', 'WhatsApp'], en: ['Call', 'WhatsApp'], eu: ['Deitu', 'WhatsApp'] }[g];
    var par = function (clase) { var x = crea('div', clase); x.appendChild(boton('txx-llamar', 'fa-phone', clase === 'txx-barra' ? B[0] : '944 838 066', 'tel:' + TEL)); x.appendChild(boton('txx-wa', 'fa-whatsapp', B[1], urlWa())); return x; };
    document.body.appendChild(par('txx-barra'));
    var c = document.querySelector('#formMasInfo #contenido') || document.getElementById('formMasInfo');
    if (c) {
      var h3 = c.querySelector('h3'), p = c.querySelector('p'), X = { es: ['¿Te interesa?', 'También puedes dejarnos tus datos y te llamamos.', 'Quiero más información del inmueble '], en: ['Interested?', 'You can also leave us your details and we will call you.', 'I would like more information about property '], eu: ['Interesatzen zaizu?', 'Zure datuak ere utz diezazkigukezu, eta deituko dizugu.', 'Informazio gehiago nahi dut higiezin honi buruz: '] }[g];
      if (h3) { h3.textContent = X[0]; fijaEu(h3); h3.parentNode.insertBefore(par('txx-contacto'), h3.nextSibling); }
      if (p && p.parentNode === c) { p.textContent = X[1]; fijaEu(p); }
      var co = c.querySelector('textarea[name="comment"]');
      if (co && !co.value && referencia()) co.value = X[2] + referencia() + '.';
    }
  }

  /* ------------------------------------------------------------------
     5k. TARJETAS SENCILLAS, para la portada y la página de error.
     Salen de los listados de la propia web: siempre están al día.
     ------------------------------------------------------------------ */
  function tarjetas(url, n, caja, fin) {
    fetch(url, { credentials: 'same-origin' }).then(function (r) { return r.ok ? r.text() : ''; }).then(function (h) {
      var g = idioma(), d = new DOMParser().parseFromString(h, 'text/html'), l = [].slice.call(d.querySelectorAll('.venta[data-url], .alquiler[data-url]')).slice(0, n);
      l.forEach(function (c) {
        var a = crea('a', 'txx-mini', '', new URL(c.getAttribute('data-url'), location.origin).pathname);
        var im = c.querySelector('figure img'), z = limpio((c.querySelector('h3') || {}).textContent), ti = limpio((c.querySelector('h4') || {}).textContent), p = limpio((c.querySelector('.precio .actual') || {}).textContent), m = limpio((c.querySelector('.supConstruida') || {}).textContent).replace(/^.*:\s*/, '');
        var t = ti.replace('Garaje / Parking', 'Garaje');
        if (g === 'eu') { z = EU[z] || z; ti = aEuskera(ti) || ti; t = ti; p = p.replace('/mes', '/hil'); }
        if (im) { var i = crea('img'); i.loading = 'lazy'; i.width = 585; i.height = 335; i.alt = t + ', ' + z; i.src = im.getAttribute('src'); a.appendChild(i); }
        a.appendChild(crea('strong', '', z)); a.appendChild(crea('span', 'txx-mini-precio', p)); a.appendChild(crea('span', 'txx-mini-tipo', t + (m ? ', ' + m.replace(' m²', '\u00a0m²') : '')));
        fijaEu(a); caja.appendChild(a);
      });
      if (fin) fin(l.length);
    }).catch(function () { if (fin) fin(0); });
  }
  function enlaceTodo(texto, url) { var a = crea('a', 'txx-todo', texto, url); fijaEu(a); return a; }

  function portada() {
    if (document.body.id !== 'home') return;
    var v = document.querySelector('article.offers.tipo_1'), h = v && v.querySelector('h2');
    if (!h) return;
    var g = idioma();
    var soloPisos = [].every.call(v.querySelectorAll('.venta h4'), function (x) { return /^(Piso en|Flat in) Santurtzi$/.test(limpio(x.textContent)); });
    var T = { es: [soloPisos ? 'Pisos en venta en Santurtzi' : 'En venta en Santurtzi', 'Ver todo en venta', 'Pisos y locales en alquiler en Santurtzi', 'Ver todo en alquiler'], en: [soloPisos ? 'Flats for sale in Santurtzi' : 'For sale in Santurtzi', 'See everything for sale', 'Flats and premises for rent in Santurtzi', 'See everything for rent'], eu: [soloPisos ? 'Santurtziko pisuak salgai' : 'Salgai Santurtzin', 'Ikusi salgai dagoen guztia', 'Santurtziko pisuak eta lokalak alokairuan', 'Ikusi alokairuan dagoen guztia'] }[g];
    h.textContent = T[0]; fijaEu(h);
    v.appendChild(enlaceTodo(T[1], TODO[g][1]));
    if (document.querySelector('article.offers.tipo_2')) return;
    var s = crea('article', 'txx-alquileres'), h2 = crea('h2', '', T[2]), caja = crea('div', 'txx-minis');
    fijaEu(h2); s.appendChild(h2); s.appendChild(caja); s.appendChild(enlaceTodo(T[3], TODO[g][2]));
    v.parentNode.insertBefore(s, v.nextSibling);
    var ya = false, ve = function () { if (ya) return; ya = true; tarjetas(TODO[g][2], 4, caja, function (n) { if (!n) s.classList.add('txx-oculta'); }); };
    if (!('IntersectionObserver' in window)) return ve();
    var io = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { io.disconnect(); ve(); } }, { rootMargin: '900px' });
    io.observe(s);
  }

  /* ------------------------------------------------------------------
     5l. PÁGINA DE ERROR: si el anuncio ya no está, otros parecidos
     ------------------------------------------------------------------ */
  function error404(cat) {
    var e = document.getElementById('error404');
    if (!e) return;
    var g = idioma(), r = location.pathname, tipo = /\/(piso|flat|apartment)/.test(r) ? '24' : /\/(local|commercial)/.test(r) ? '10' : /\/(garaje|garage)/.test(r) ? '11' : /\/(trastero|storage)/.test(r) ? '12' : '';
    var anuncio = tipo && /-(es|gb)\d+\.html$/.test(r);
    var T = { es: ['Este inmueble ya no está disponible', 'Puede que ya se haya vendido o alquilado. Mira estos otros o llámanos al 944\u00a0838\u00a0066 y te ayudamos a buscar.', 'No encontramos esta página', 'Puede que la dirección tenga un error o que la página ya no exista. Desde aquí puedes seguir buscando.', 'Otros inmuebles'],
      en: ['This property is no longer available', 'It may already have been sold or let. Have a look at these, or call us on 944\u00a0838\u00a0066 and we will help you find one.', 'We cannot find this page', 'There may be a mistake in the address, or the page may no longer exist. You can carry on searching from here.', 'Other properties'],
      eu: ['Higiezin hau jada ez dago eskuragarri', 'Baliteke salduta edo alokatuta egotea. Begiratu beste hauek, edo deitu 944\u00a0838\u00a0066 telefonora eta bilatzen lagunduko dizugu.', 'Ez dugu orri hau aurkitu', 'Baliteke helbidea gaizki idatzita egotea edo orria jada ez egotea. Hemendik bilatzen jarrai dezakezu.', 'Beste higiezin batzuk'] }[g];
    var t = cat[1].concat(cat[2]).filter(function (x) { return x.tipo === tipo; })[0], url = t ? t.url : TODO[g][1];
    // Misma zona, si hay algo en ella
    if (t) t.zonas.forEach(function (z) { var m = z.url.match(/-zona-(.+)\.html$/); if (m && r.indexOf('zona-' + m[1]) > 0) url = z.url; });
    e.textContent = ''; e.className = 'txx-error';
    var h = crea('h1', 'txx-h1', T[anuncio ? 0 : 2]), p = crea('p', '', T[anuncio ? 1 : 3]), caja = crea('div', 'txx-minis'), nav = crea('nav', 'txx-tipos');
    e.appendChild(h); e.appendChild(p); e.appendChild(caja);
    nav.setAttribute('aria-label', T[4]);
    [1, 2].forEach(function (o) { cat[o].forEach(function (x) { nav.appendChild(crea('a', '', x.nombre + ' ' + { es: ['en venta', 'en alquiler'], en: ['for sale', 'for rent'], eu: ['salgai', 'alokairuan'] }[g][o - 1], x.url)); }); });
    e.appendChild(nav); fijaEu(h); fijaEu(p); fijaEu(nav);
    document.title = T[anuncio ? 0 : 2] + ' | Inmobiliaria Txitxarra';
    var completa = function (n) { if (n < 3 && t && url !== t.url) tarjetas(t.url, 4, caja, function () { var v = {}; [].slice.call(caja.children).forEach(function (a, i) { var u = a.getAttribute('href'); if (v[u] || Object.keys(v).length > 3) a.remove(); v[u] = 1; }); }); };
    tarjetas(url, 4, caja, completa);
  }

  /* ------------------------------------------------------------------
     5m. FILTROS: fuera los que aquí no sirven (amarre, piscina, domótica…)
     Siguen en el formulario con su valor por defecto. Si uno viene
     elegido en la dirección, se ve.
     ------------------------------------------------------------------ */
  var SOBRAN = ['amarre', 'domotica', 'tour', 'de_banco', 'aa', 'mascota', 't_fotos', 't_precio', 't_piscina', 'piscina', 'fecha_alta', 'id_tag[]', 'tipos_obra', 'primera_linea', 'vistas', 'tipo_calefaccion'];
  function filtros() {
    var m = location.pathname.match(RUTA), sinHab = m && /^1[012]$/.test(m[1]);
    document.querySelectorAll('#frmFilter, #buscadorAvanzado').forEach(function (f) {
      var quita = SOBRAN.concat(sinHab && f.id === 'frmFilter' ? ['bed[]', 'bath[]'] : []);
      quita.forEach(function (n) {
        var l = [].slice.call(f.querySelectorAll('[name="' + n + '"]')).filter(function (i) { return i.type !== 'hidden'; });
        if (l.some(function (i) { return i.value && (i.type === 'checkbox' || i.type === 'radio' ? i.checked : true); })) return;
        l.forEach(function (i) {
          var c = i.closest('span, li') || i.closest('.line') || i.parentElement;
          if (c.querySelectorAll('input:not([type="hidden"]), select').length > 1 && i.type !== 'radio') c = i.parentElement;
          c.classList.add('txx-oculta');
        });
      });
      f.querySelectorAll('.line, fieldset').forEach(function (l) {
        var c = [].slice.call(l.querySelectorAll('input:not([type="hidden"]), select'));
        if (c.length && c.every(function (i) { return i.closest('.txx-oculta'); })) l.classList.add('txx-oculta');
      });
    });
  }

  /* ------------------------------------------------------------------
     5n. MEDICIÓN: qué inmueble genera cada contacto
     Solo si la persona ha aceptado las cookies analíticas: sin eso, gtag
     no existe. Las llamadas y el WhatsApp ya se cuentan desde el panel.
     ------------------------------------------------------------------ */
  function medicion() {
    var puesto = false, r = referencia();
    window.addEventListener('click', function () {
      if (puesto || !r || typeof window.gtag !== 'function') return;
      puesto = true; window.gtag('set', { inmueble: r });
    }, true);
    document.querySelectorAll('#frmPropertyContact, #frmContact, #frmCaptacion').forEach(function (f) {
      var ok = f.querySelector('.messages .ok'), hecho = false;
      if (!ok) return;
      var mira = function () {
        if (hecho || !ok.textContent.trim() || getComputedStyle(ok).display === 'none' || typeof window.gtag !== 'function') return;
        hecho = true;
        var q = { formulario: f.id === 'frmPropertyContact' ? 'ficha' : f.id === 'frmCaptacion' ? 'vender_largo' : document.body.classList.contains('txx-vender') ? 'vender' : 'contacto' };
        if (r) q.inmueble = r;
        window.gtag('event', 'envio_formulario', q);
      };
      new MutationObserver(mira).observe(ok, { childList: true, characterData: true, subtree: true, attributes: true });
      setTimeout(mira, 2500);
    });
  }

  /* ------------------------------------------------------------------
     6. AVISO DE COOKIES — botón "Rechazar todo"
     $.gdprcookie lee las etiquetas de los <li> de
     #wxp_cookie_warning_data div.content ul (el último ul).
     El texto del backoffice solo trae 2 <li>, por eso no sale el rechazo.
     Debe registrarse ANTES de que corra main.min.js: por eso va fuera
     de ready() y este fichero se carga sin defer.
     ------------------------------------------------------------------ */
  var stopCookies = new MutationObserver(function () {
    var box = document.getElementById('wxp_cookie_warning_data');
    if (!box) return;
    var uls = box.querySelectorAll('div.content ul');
    var btns = uls[uls.length - 1];
    if (btns && btns.querySelectorAll('li').length === 2) {
      var li = document.createElement('li');
      li.textContent = 'Rechazar todo';
      btns.appendChild(li);
    }
    stopCookies.disconnect();
  });
  stopCookies.observe(document.documentElement, { childList: true, subtree: true });

  /* Lo que cambia la disposición se hace en cuanto existe el pie, sin esperar
     a los scripts de Inmoweb: si no, la página se ve primero sin recolocar y
     da un salto. Si el observador no llega a tiempo, lo hace ready(). */
  var cat = { 1: [], 2: [] }, hecho = false;
  function paso(n, fn) { try { fn(); } catch (e) { console.warn('[txx] ' + n, e); } }
  function enseña() { document.documentElement.classList.remove('txx-espera'); }
  function disposicion() {
    if (hecho) return;
    hecho = true;
    paso('images', images); paso('a11y', a11y); paso('vacios', vacios); paso('jsonld', jsonld);
    paso('captacion', captacion); paso('enlaces', enlaces); paso('vender', vender);
    paso('titulares', titulares); paso('pulsables', pulsables);
    paso('zonas', function () { cat = catalogo(); zonas(cat); listados(cat); });
    paso('ficha', ficha); paso('whatsapp', whatsapp);
    enseña();
  }
  var pie = new MutationObserver(function () {
    var f = document.querySelector('footer');
    if (!f || !(f.nextElementSibling || document.readyState !== 'loading')) return;
    pie.disconnect();
    disposicion();
  });
  if (document.readyState === 'loading') {
    document.documentElement.classList.add('txx-espera');
    setTimeout(enseña, 3000);   // pase lo que pase, la página se ve
    pie.observe(document.documentElement, { childList: true, subtree: true });
  }

  ready(function () {
    pie.disconnect();
    disposicion();
    paso('menus', menus);
    paso('portada', portada); paso('error404', function () { error404(cat); });
    paso('filtros', filtros); paso('medicion', medicion); paso('nombres', nombres);
    paso('sinTraducir', sinTraducir); paso('idiomas', idiomas); paso('canonical', canonical);
  });
  // Los plugins de fotos terminan después: se repasa al cargar
  window.addEventListener('load', function () {
    setTimeout(function () { try { nombres(); } catch (e) { console.warn('[txx] nombres', e); } }, 800);
  });
})();
