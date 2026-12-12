/* publicacion.js — Formulario Minimalista "Publicar anuncio" (enlaza2.pe) */
(function () {
  'use strict';

  /* ---- Configuración ---- */
  const WHATSAPP_ADMIN = '51991490519';
  const CLASE_PANEL_TEMA = 'offcanvas-menu';
  const MAX_DESCRIPCION = 350;

  /* ---- Utilidades ---- */
  const tarjetaDe = (el) => el.closest('.blz-publicar-card');

  function limpiarTexto(texto) {
    return String(texto || '')
      .replace(/\r\n?/g, '\n')
      .replace(/<[^>]*>/g, '')
      .replace(/[<>]/g, '')
      .replace(/(https?:\/\/[^\s]+)|(www\.[^\s]+)/gi, '')
      .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
      .replace(/([!?¿¡])\1{2,}/g, '$1$1')
      .replace(/[ \t]{2,}/g, ' ')
      .replace(/ *\n */g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  function setAcordeonDuracion(tarjeta, abrir) {
    if (!tarjeta) return;
    const panel = tarjeta.querySelector('#panelDuracion');
    const textoToggle = tarjeta.querySelector('#textoToggleDuracion');
    const iconoToggle = tarjeta.querySelector('#iconoToggleDuracion');
    if (!panel) return;

    panel.hidden = !abrir;
    if (textoToggle) textoToggle.textContent = abrir ? 'Cerrar' : 'Cambiar';
    if (iconoToggle) {
      iconoToggle.className = abrir ? 'bi bi-chevron-up' : 'bi bi-chevron-down';
    }
  }

  /* ---- Delegación de Clics ---- */
  document.addEventListener('click', function (e) {
    const t = e.target;

    // 1. Acordeón de duración ("Cambiar" / "Cerrar")
    const toggleDur = t.closest('#btnToggleDuracion');
    if (toggleDur) {
      e.preventDefault();
      const tarjeta = tarjetaDe(toggleDur);
      const panel = tarjeta && tarjeta.querySelector('#panelDuracion');
      if (panel) setAcordeonDuracion(tarjeta, panel.hidden);
      return;
    }

    // 2. Botón Publicar
    const publicar = t.closest('#btnPublicarMini');
    if (publicar) {
      e.preventDefault();
      procesarYEnviar(tarjetaDe(publicar));
      return;
    }
  });

  /* ---- Checkboxes de Selección Única ---- */
  document.addEventListener('change', function (e) {
    const chk = e.target;
    if (!chk.matches('input[type="checkbox"]')) return;

    const gruposUnicos = ['categoriaAnuncio', 'opcionImagen', 'duracionAnuncio'];
    if (!gruposUnicos.includes(chk.name)) return;

    const tarjeta = tarjetaDe(chk);
    if (!tarjeta) return;

    // Evita que el usuario deje el grupo sin ninguna opción marcada
    if (!chk.checked) {
      chk.checked = true;
      return;
    }

    // Desmarca las demás opciones del mismo grupo
    tarjeta.querySelectorAll(`input[name="${chk.name}"]`).forEach((otro) => {
      if (otro !== chk) otro.checked = false;
    });

    // Si cambió la duración, actualiza texto resumen y botón principal
    if (chk.name === 'duracionAnuncio') {
      const precio = chk.dataset.precio || '0';
      const label = chk.dataset.label || '7 días (Gratis)';

      const textoActual = tarjeta.querySelector('#textoDuracionActual');
      if (textoActual) textoActual.textContent = label;

      const btnPublicar = tarjeta.querySelector('#btnPublicarMini');
      if (btnPublicar) {
        btnPublicar.textContent = precio === '0'
          ? 'Continuar en WhatsApp (Gratis) →'
          : `Enviar por WhatsApp (S/ ${precio}) →`;

      }
    }
  });

  /* ---- Inputs y Contadores ---- */
  document.addEventListener('input', function (e) {
    // Contador progresivo (0/350)
    if (e.target.matches('#miniDescripcion')) {
      if (e.target.value.length > MAX_DESCRIPCION) {
        e.target.value = e.target.value.slice(0, MAX_DESCRIPCION);
      }
      const tarjeta = tarjetaDe(e.target);
      const contador = tarjeta && tarjeta.querySelector('#countDescripcion');
      if (contador) {
        const largo = e.target.value.length;
        contador.textContent = largo;
        contador.parentElement.classList.toggle('blz-counter-warning', largo >= MAX_DESCRIPCION - 40);
      }
    }

    // Solo números para WhatsApp
    if (e.target.matches('#miniWhatsapp')) {
      e.target.value = e.target.value.replace(/\D/g, '');
    }
  });

  /* ---- Validación y Envío ---- */
  function procesarYEnviar(tarjeta) {
    if (!tarjeta) return;

    // Filtro anti-bots
    const honeypot = tarjeta.querySelector('#gonzalo');
    if (honeypot && honeypot.value.trim() !== '') return;

    const inputDesc = tarjeta.querySelector('#miniDescripcion');
    const inputWsp = tarjeta.querySelector('#miniWhatsapp');

    const descripcionCompleta = limpiarTexto(inputDesc ? inputDesc.value : '');
    const telefono = (inputWsp ? inputWsp.value : '').replace(/\D/g, '');

    if (descripcionCompleta.length < 10) {
      alert('Describe mejor tu anuncio (mínimo 10 letras).');
      if (inputDesc) inputDesc.focus();
      return;
    }

    if (!/^(51)?9\d{8}$/.test(telefono)) {
      alert('Ingresa un número de WhatsApp válido de 9 dígitos (ej. 987654321).');
      if (inputWsp) inputWsp.focus();
      return;
    }

    // Extrae datos seleccionados
    const catChk = tarjeta.querySelector('input[name="categoriaAnuncio"]:checked');
    const categoria = catChk ? catChk.value : 'Empleos';

    const imgChk = tarjeta.querySelector('input[name="opcionImagen"]:checked');
    const infoImagen = imgChk ? imgChk.value : 'No tengo imágenes';

    const durChk = tarjeta.querySelector('input[name="duracionAnuncio"]:checked');
    const dias = durChk ? durChk.dataset.dias : '7';
    const precio = durChk ? durChk.dataset.precio : '0';
    const textoPago = precio === '0' ? 'Gratis' : `S/ ${precio}`;

    // Toma la primera línea como título corto para facilitar tu revisión
    const lineas = descripcionCompleta.split('\n');
    const tituloAuto = lineas[0].slice(0, 60);

    const mensaje = [
      '👉 *PRESIONA ENVIAR (➤) PARA PUBLICAR TU ANUNCIO:*\n',
      `*Categoría:* ${categoria}`,
      `*Título:* ${tituloAuto}`,
      `*Descripción:* ${descripcionCompleta}`,
      `*WhatsApp:* ${telefono}`,
      `*Imágenes:* ${infoImagen}`,
      `*Duración:* ${dias} días (${textoPago})`
    ].join('\n');

    window.open(
      `https://wa.me/${WHATSAPP_ADMIN}?text=${encodeURIComponent(mensaje)}`,
      '_blank',
      'noopener'
    );

    resetearYCerrar(tarjeta);
  }

  /* ---- Control del Panel del Tema ---- */
  function formularioDelPanel() {
    return document.querySelector('.site-mobile-menu-body #menu-formulario') || document.getElementById('menu-formulario');
  }

  function resetearYCerrar(tarjeta) {
    if (tarjeta) {
      tarjeta.querySelectorAll('#miniDescripcion, #miniWhatsapp').forEach((el) => {
        el.value = '';
      });

      const contador = tarjeta.querySelector('#countDescripcion');
      if (contador) contador.textContent = '0';
      if (contador && contador.parentElement) {
        contador.parentElement.classList.remove('blz-counter-warning');
      }

      setAcordeonDuracion(tarjeta, false);
    }
    cerrarFormularioPublicar();
  }

  function abrirFormularioPublicar() {
    const form = formularioDelPanel();
    if (!form) return;
    form.style.display = 'block';
    document.body.classList.add(CLASE_PANEL_TEMA);
  }

  function cerrarFormularioPublicar() {
    const form = formularioDelPanel();
    if (form) form.style.display = '';
    document.body.classList.remove(CLASE_PANEL_TEMA);
  }

  new MutationObserver(function () {
    if (!document.body.classList.contains(CLASE_PANEL_TEMA)) {
      const form = formularioDelPanel();
      if (form) form.style.display = '';
    }
  }).observe(document.body, { attributes: true, attributeFilter: ['class'] });

  window.abrirFormularioPublicar = abrirFormularioPublicar;
  window.cerrarFormularioPublicar = cerrarFormularioPublicar;
})();
