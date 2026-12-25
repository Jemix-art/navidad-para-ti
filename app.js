(() => {
  const raiz = document.documentElement;
  const portada = document.getElementById('portada');
  const sobre = document.getElementById('sobre');
  const carta = document.getElementById('carta');
  const invierno = document.getElementById('invierno');
  const reducir = matchMedia('(prefers-reduced-motion: reduce)');
  const azar = (a, b) => a + Math.random() * (b - a);
  const DURACION = 2100;
  let abierto = false;

  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  scrollTo(0, 0);

  // El estado final se aplica al instante; las animaciones solo lo acompañan.
  // Si alguna no corre, la carta ya está en su sitio.
  function abrir() {
    if (abierto) return;
    abierto = true;
    const s = sobre.querySelector('img').getBoundingClientRect();
    raiz.classList.remove('cerrado');
    invierno.classList.add('visible');
    sobre.disabled = true;
    carta.querySelector('h1').focus({ preventScroll: true });

    const animado = typeof carta.animate === 'function';
    if (!animado || reducir.matches) {
      portada.hidden = true;
      if (animado) carta.animate({ opacity: [0, 1] }, 220);
      return;
    }
    setTimeout(() => { portada.hidden = true; }, DURACION);
    try { sacarCarta(s); } catch (error) { portada.hidden = true; console.error(error); }
  }

  function sacarCarta(s) {
    const c = carta.getBoundingClientRect();
    const escala = s.width * 0.76 / c.width;
    const dx = s.left + s.width / 2 - (c.left + c.width / 2);

    // La hoja real sale doblada desde atrás del sobre: el recorte es su doblez.
    const hoja = (arriba, abajo, giro) => ({
      transform: `translate(${dx}px,${arriba - c.top}px) scale(${escala}) rotate(${giro}deg)`,
      clipPath: `inset(-70px -70px ${Math.max(0, c.height - (abajo - arriba) / escala)}px -70px)`
    });
    const pie = s.top + s.height * 0.78;
    const asoma = Math.max(8, s.top - s.height * 0.42);
    carta.style.transformOrigin = '50% 0';
    carta.animate([
      { ...hoja(s.top + s.height * 0.3, pie, 0), opacity: 0, offset: 0 },
      { ...hoja(s.top + s.height * 0.28, pie, 0), opacity: 1, offset: 0.08, easing: 'cubic-bezier(.4,0,.3,1)' },
      { ...hoja(asoma, pie, -0.8), opacity: 1, offset: 0.46, easing: 'cubic-bezier(.45,0,.15,1)' },
      { transform: 'translate(0,0) scale(1) rotate(0deg)', clipPath: 'inset(-70px -70px -70px -70px)', opacity: 1, offset: 1 }
    ], { duration: DURACION });

    for (const texto of portada.querySelectorAll('p')) {
      texto.animate({ opacity: [1, 0], transform: ['none', 'translateY(-10px)'] },
        { duration: 320, easing: 'ease-out', fill: 'forwards' });
    }

    const bajada = innerHeight - s.top + 40;
    sobre.animate([
      { transform: 'none', opacity: 1, offset: 0, easing: 'ease-out' },
      { transform: 'scale(.975)', opacity: 1, offset: 0.07, easing: 'ease-out' },
      { transform: 'none', opacity: 1, offset: 0.18 },
      { transform: 'translateY(5px)', opacity: 1, offset: 0.4, easing: 'cubic-bezier(.5,0,.75,.6)' },
      { transform: `translateY(${bajada * 0.72}px) rotate(-2deg)`, opacity: 1, offset: 0.72 },
      { transform: `translateY(${bajada}px) rotate(-3deg)`, opacity: 0, offset: 0.84 },
      { transform: `translateY(${bajada}px) rotate(-3deg)`, opacity: 0, offset: 1 }
    ], { duration: DURACION, fill: 'forwards' });

    sobre.querySelector('.brillo').animate([
      { opacity: 0.6, transform: 'scale(1)' },
      { opacity: 1, transform: 'scale(1.6)', offset: 0.3 },
      { opacity: 0, transform: 'scale(2.1)' }
    ], { duration: 850, easing: 'ease-out', fill: 'forwards' });

    chispas(s.left + s.width * 0.49, s.top + s.height * 0.58, s.width);

    invierno.animate({ opacity: [0, 1], transform: ['translateY(36px)', 'none'] },
      { duration: 850, delay: DURACION * 0.52, easing: 'ease-out', fill: 'backwards' });
  }

  function chispas(x, y, ancho) {
    for (let i = 0; i < 24; i++) {
      const chispa = document.createElement('i');
      const lado = azar(6, 17), angulo = i * 2.4, lejos = ancho * azar(0.2, 0.62);
      const px = Math.cos(angulo) * lejos, py = Math.sin(angulo) * lejos * 0.8;
      chispa.className = 'chispa';
      chispa.setAttribute('aria-hidden', 'true');
      chispa.style.cssText = `left:${x - lado / 2}px;top:${y - lado / 2}px;width:${lado}px;height:${lado}px`;
      portada.append(chispa);
      chispa.animate([
        { transform: 'scale(.2)', opacity: 1 },
        { transform: `translate(${px}px,${py}px) scale(1) rotate(60deg)`, opacity: 1, offset: 0.55 },
        { transform: `translate(${px * 1.12}px,${py + 38}px) scale(0) rotate(130deg)`, opacity: 0 }
      ], { duration: azar(750, 1350), easing: 'cubic-bezier(.15,.7,.4,1)', fill: 'forwards' });
    }
  }

  function encenderLuces() {
    const luces = document.getElementById('luces');
    const orilla = ancho => Math.random() < 0.5 ? azar(1, ancho) : azar(99 - ancho, 98);
    const poner = (clase, x, y, talla, duracion) => {
      const luz = document.createElement('i');
      luz.className = clase;
      const datos = { x: x + '%', y: y + '%', t: talla + 'px', d: duracion + 's', r: -azar(0, duracion) + 's' };
      for (const [nombre, valor] of Object.entries(datos)) luz.style.setProperty('--' + nombre, valor);
      luces.append(luz);
    };
    for (let i = 0; i < 20; i++) poner('destello', orilla(30), azar(2, 46), azar(4, 10), azar(3, 7));
    for (let i = 0; i < 16; i++) poner('luciernaga', orilla(19), azar(36, 94), azar(10, 20), azar(9, 17));
  }

  function prepararCamino() {
    const camino = document.getElementById('camino');
    const ruta = camino.querySelector('.ruta');
    const viajera = camino.querySelector('.viajera');
    const SALTOS = 9;
    let viajando = false;

    // Se achica al alejarse y se detiene junto a la puerta, sin taparla.
    const paso = (avance, salto = 0, giro = 0) => {
      const p = ruta.getPointAtLength(ruta.getTotalLength() * 0.87 * avance);
      const escala = 1 - avance * 0.5;
      return `translate(${p.x}px,${p.y - salto * escala}px) rotate(${giro}deg) scale(${escala})`;
    };

    camino.addEventListener('click', () => {
      if (viajando) return;
      const repite = camino.classList.contains('llego');
      camino.classList.remove('llego');

      if (reducir.matches || typeof viajera.animate !== 'function') {
        viajera.style.transform = paso(repite ? 0 : 1);
        camino.classList.toggle('llego', !repite);
        return;
      }

      const cuadros = [];
      for (let i = 0; i < SALTOS; i++) {
        cuadros.push({ transform: paso(i / SALTOS), offset: i / SALTOS, easing: 'ease-out' });
        cuadros.push({ transform: paso((i + 0.5) / SALTOS, 8, i % 2 ? 4 : -4), offset: (i + 0.5) / SALTOS, easing: 'ease-in' });
      }
      cuadros.push({ transform: paso(1), offset: 1 });

      viajando = true;
      viajera.style.transform = paso(1);
      if (repite) viajera.animate({ opacity: [0, 1] }, 250);
      viajera.animate(cuadros, { duration: SALTOS * 310 }).onfinish = () => {
        viajando = false;
        camino.classList.add('llego');
      };
    });
  }

  sobre.addEventListener('click', abrir);
  prepararCamino();
  encenderLuces();
  window.montarNieve(invierno, reducir);
})();
