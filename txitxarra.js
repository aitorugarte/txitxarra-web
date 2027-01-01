/*! ==========================================================================
 *  txitxarra.js — imágenes, accesibilidad, datos estructurados y cookies
 *  Carga:  <script src=".../txitxarra.js?v=1"></script>   (SIN defer)
 *  No fija cookies. No depende de jQuery.
 *  v1.1.3 — enero 2027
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

    add({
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
      if (/^(https?:\/\/(www\.)?txitxarra\.com)?\/form_captacion\/?$/.test(a.getAttribute('href'))) a.setAttribute('href', '/contact/#vender');
    });
    // Quien llega desde Google al formulario largo tiene arriba el acceso al corto
    var tx = /^\/form_captacion\/?$/.test(location.pathname) && document.querySelector('#seccionInterna .texto');
    if (tx) {
      tx.innerHTML = '<p>Déjanos tus datos y te llamamos. Llevamos más de 30 años en la intermediación inmobiliaria.</p>' +
        '<p><a class="txx-atajo" href="/contact/#vender">Quiero que me llaméis</a></p>' +
        '<p>Si prefieres darnos ya todos los detalles, rellena este formulario. Los campos marcados con * son obligatorios.</p>';
    }
    window.addEventListener('hashchange', function () { if (/^\/contact\/?$/.test(location.pathname)) location.reload(); });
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

  ready(function () {
    try { images(); }     catch (e) { console.warn('[txx] images', e); }
    try { a11y(); }       catch (e) { console.warn('[txx] a11y', e); }
    try { vacios(); }     catch (e) { console.warn('[txx] vacios', e); }
    try { jsonld(); }     catch (e) { console.warn('[txx] jsonld', e); }
    try { captacion(); }  catch (e) { console.warn('[txx] captacion', e); }
    try { menus(); }      catch (e) { console.warn('[txx] menus', e); }
    try { enlaces(); }    catch (e) { console.warn('[txx] enlaces', e); }
    try { vender(); }     catch (e) { console.warn('[txx] vender', e); }
    try { nombres(); }    catch (e) { console.warn('[txx] nombres', e); }
    try { sinTraducir(); } catch (e) { console.warn('[txx] sinTraducir', e); }
    try { canonical(); }  catch (e) { console.warn('[txx] canonical', e); }
  });
  // Los plugins de fotos terminan después: se repasa al cargar
  window.addEventListener('load', function () {
    setTimeout(function () { try { nombres(); } catch (e) { console.warn('[txx] nombres', e); } }, 800);
  });
})();
