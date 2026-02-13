//© Zero - Código libre no comercial

// ===== VARIABLES GLOBALES =====
let photosFloating = []; // Guardar referencias a las fotos
let photoInterval = null;
let typingFinished = false;
let photoCount = 10; // Número de fotos (image1.jpg a image10.jpg)
let spawnedPhotos = 0;

// ===== CARGA DEL SVG =====
fetch('Img/treelove.svg')
  .then(res => res.text())
  .then(svgText => {
    const container = document.getElementById('tree-container');
    container.innerHTML = svgText;
    const svg = container.querySelector('svg');
    if (!svg) return;

    const allPaths = Array.from(svg.querySelectorAll('path'));
    allPaths.forEach(path => {
      path.style.stroke = '#222';
      path.style.strokeWidth = '2.5';
      path.style.fillOpacity = '0';
      const length = path.getTotalLength();
      path.style.strokeDasharray = length;
      path.style.strokeDashoffset = length;
      path.style.transition = 'none';
    });

    setTimeout(() => {
      allPaths.forEach((path, i) => {
        path.style.transition = `stroke-dashoffset 1.2s cubic-bezier(.77,0,.18,1) ${i * 0.08}s, fill-opacity 0.5s ${0.9 + i * 0.08}s`;
        path.style.strokeDashoffset = 0;
        setTimeout(() => {
          path.style.fillOpacity = '1';
          path.style.stroke = '';
          path.style.strokeWidth = '';
        }, 1200 + i * 80);
      });

      const totalDuration = 1200 + (allPaths.length - 1) * 80 + 500;
      setTimeout(() => {
        svg.classList.add('move-and-scale');
        setTimeout(() => {
          showDedicationText();
          startFloatingObjects(); // Pétalos originales
          startFloatingPhotos();  // NUEVO: Inicia las fotos
          showCountdown();
          playBackgroundMusic();
        }, 1200);
      }, totalDuration);
    }, 50);

    const heartPaths = allPaths.filter(el => {
      const style = el.getAttribute('style') || '';
      return style.includes('#FC6F58') || style.includes('#C1321F');
    });
    heartPaths.forEach(path => {
      path.classList.add('animated-heart');
    });
  });

// ===== FUNCIONES PARA FOTOS FLOTANTES =====
function startFloatingPhotos() {
  const container = document.getElementById('photo-container');
  if (!container) return;
  
  // Limpiar contenedor
  container.innerHTML = '';
  photosFloating = [];
  spawnedPhotos = 0;
  
  // Crear las 10 fotos inicialmente invisibles
  for (let i = 1; i <= photoCount; i++) {
    const img = document.createElement('img');
    img.src = `Img/image${i}.jpg`; // Ajusta la ruta si es necesario
    img.alt = `Recuerdo ${i}`;
    img.className = 'photo-floating';
    img.dataset.index = i;
    img.loading = 'lazy';
    
    // Manejar error si la imagen no existe
    img.onerror = function() {
      console.warn(`No se pudo cargar la imagen image${i}.jpg`);
      this.style.display = 'none';
    };
    
    container.appendChild(img);
    photosFloating.push(img);
  }
  
  // Comenzar animación cíclica
  spawnPhotoWave();
}

function spawnPhotoWave() {
  if (typingFinished) return;
  
  const availablePhotos = photosFloating.filter(photo => 
    !photo.classList.contains('floating') && photo.style.display !== 'none'
  );
  
  if (availablePhotos.length === 0) {
    setTimeout(() => {
      hideSomePhotos(3);
      setTimeout(spawnPhotoWave, 500);
    }, 2000);
    return;
  }
  
  const randomIndex = Math.floor(Math.random() * availablePhotos.length);
  const photo = availablePhotos[randomIndex];
  
  // Obtener posición del árbol para referencia
  const treeContainer = document.getElementById('tree-container');
  const treeRect = treeContainer ? treeContainer.getBoundingClientRect() : null;
  
  // Calcular posición inicial: SIEMPRE a la derecha del árbol
  let startX, startY;
  
  if (treeRect) {
    // Límite derecho del árbol + un margen
    const treeRight = treeRect.right;
    // Margen mínimo desde el árbol (evita que toquen el árbol)
    const marginFromTree = 40;
    // Ancho de la foto
    const photoWidth = 120;
    
    // La foto aparecerá entre treeRight + marginFromTree y el borde derecho de la pantalla
    const minX = treeRight + marginFromTree;
    const maxX = window.innerWidth - photoWidth - 30; // No pegar al borde
    
    startX = Math.min(maxX, Math.max(minX, minX + Math.random() * 200));
    
    // Altura aleatoria en la mitad inferior de la pantalla (para que suban)
    startY = window.innerHeight * 0.6 + Math.random() * (window.innerHeight * 0.3);
  } else {
    // Fallback si no hay árbol
    startX = window.innerWidth * 0.7 + Math.random() * 150;
    startY = window.innerHeight * 0.7 + Math.random() * 150;
  }
  
  // Aplicar posición
  photo.style.left = startX + 'px';
  photo.style.top = startY + 'px';
  photo.style.opacity = '0';
  photo.classList.add('floating');
  
  // Forzar reflow
  void photo.offsetWidth;
  
  // Animación: subir y desvanecer (siempre hacia arriba, con ligero movimiento lateral)
  const duration = 7000 + Math.random() * 4000; // 7-11 segundos
  const endY = -250; // Arriba de la pantalla
  const driftX = (Math.random() - 0.5) * 100; // Movimiento lateral suave
  const rotation = (Math.random() - 0.5) * 20; // Pequeña rotación (grados)
  
  photo.style.transition = `transform ${duration}ms linear, opacity ${duration * 0.8}ms`;
  photo.style.transform = `translate(${driftX}px, ${endY - startY}px) scale(${0.7 + Math.random() * 0.5}) rotate(${rotation}deg)`;
  photo.style.opacity = '1';
  
  // Al terminar animación, ocultar y quitar clase
  setTimeout(() => {
    photo.style.opacity = '0';
    setTimeout(() => {
      photo.classList.remove('floating');
      photo.style.transition = '';
      photo.style.transform = '';
    }, 500);
  }, duration - 500);
  
  spawnedPhotos++;
  
  // Programar siguiente foto (solo si no ha terminado la carta)
  if (!typingFinished) {
    const nextDelay = 900 + Math.random() * 1500; // 0.9-2.4 segundos entre fotos
    setTimeout(spawnPhotoWave, nextDelay);
  }
}

function hideSomePhotos(count) {
  const visiblePhotos = photosFloating.filter(photo => photo.classList.contains('floating'));
  // Ocultar las más antiguas (primeras del array)
  for (let i = 0; i < Math.min(count, visiblePhotos.length); i++) {
    const photo = visiblePhotos[i];
    photo.style.opacity = '0';
    setTimeout(() => {
      photo.classList.remove('floating');
      photo.style.transition = '';
      photo.style.transform = '';
    }, 500);
  }
}

function showAllPhotosFinal() {
  typingFinished = true;
  
  // Detener todas las animaciones actuales
  photosFloating.forEach(photo => {
    photo.style.transition = 'none';
    photo.style.opacity = '0';
    photo.classList.remove('floating');
  });
  
  // Posicionar todas en el lado derecho (columna vertical)
  const treeContainer = document.getElementById('tree-container');
  const treeRect = treeContainer ? treeContainer.getBoundingClientRect() : null;
  
  let baseX;
  if (treeRect) {
    // Posicionar a la derecha del árbol, con margen
    baseX = Math.min(treeRect.right + 80, window.innerWidth - 160);
  } else {
    baseX = window.innerWidth - 160; // Default: cerca del borde derecho
  }
  
  const startY = 80;
  const spacing = 130; // Espacio entre fotos
  
  // Filtrar fotos que sí se cargaron
  const validPhotos = photosFloating.filter(photo => photo.style.display !== 'none');
  
  validPhotos.forEach((photo, index) => {
    // Posición en columna vertical
    photo.style.left = baseX + 'px';
    photo.style.top = (startY + index * spacing) + 'px';
    photo.style.transform = 'scale(1) rotate(0deg)';
    photo.style.opacity = '1';
    photo.style.transition = 'all 0.7s cubic-bezier(0.34, 1.56, 0.64, 1)';
    photo.classList.add('final-show');
    
    // Pequeño retraso escalonado para efecto cascada
    photo.style.transitionDelay = (index * 0.08) + 's';
  });
  
  // Ajustar el contenedor si hay muchas fotos
  if (validPhotos.length > 6) {
    // Si son muchas, hacer la columna más compacta
    validPhotos.forEach((photo, index) => {
      photo.style.top = (60 + index * 110) + 'px';
    });
  }
}

// ===== FUNCIONES ORIGINALES (modificadas) =====
function getURLParam(name) {
  const url = new URL(window.location.href);
  return url.searchParams.get(name);
}

function showDedicationText() {
  let text = getURLParam('text');
  if (!text) {
    text = `Amor mio:

Hoy es un día especial, pero la verdad es que contigo cualquier día lo es. Aun así, quiero aprovechar este San Valentín para recordarte lo mucho que te amo y lo agradecido que estoy por compartir nuevamente esta fecha contigo, con la mujer que llena mi vida de amor, calma y felicidad.

Gracias por estar a mi lado, por elegirme todos los días, por acompañarme en los momentos buenos y en los difíciles, y por hacerme sentir amado de una manera tan única. Tu amor ha sido un regalo constante, una luz que me guía.

Gracias por ser mi novia, mi mujer, mi compañera, mi apoyo y el amor de mi vida. Gracias por tu sonrisa, por tu paciencia, por tu ternura y por todo lo que eres. No hay palabras suficientes para expresar lo mucho que significas para mí, pero quiero que nunca dudes de una cosa: te amo con todo mi corazón, hoy y siempre.`;
  } else {
    text = decodeURIComponent(text).replace(/\\n/g, '\n');
  }
  
  const container = document.getElementById('dedication-text');
  container.classList.add('typing');
  let i = 0;
  
  function type() {
    if (i <= text.length) {
      container.textContent = text.slice(0, i);
      i++;
      setTimeout(type, text[i - 2] === '\n' ? 350 : 45);
    } else {
      // Al terminar el typing, mostrar firma y fotos finales
      setTimeout(showSignature, 600);
      setTimeout(showAllPhotosFinal, 1000); // Mostrar fotos finales
    }
  }
  type();
}

function showSignature() {
  const dedication = document.getElementById('dedication-text');
  let signature = dedication.querySelector('#signature');
  if (!signature) {
    signature = document.createElement('div');
    signature.id = 'signature';
    signature.className = 'signature';
    dedication.appendChild(signature);
  }
  let firma = getURLParam('firma');
  signature.textContent = firma ? decodeURIComponent(firma) : "Con amor, Alex, Te amo preciosa!!";
  signature.classList.add('visible');
}

function startFloatingObjects() {
  const container = document.getElementById('floating-objects');
  let count = 0;
  function spawn() {
    let el = document.createElement('div');
    el.className = 'floating-petal';
    el.style.left = `${Math.random() * 90 + 2}%`;
    el.style.top = `${100 + Math.random() * 10}%`;
    el.style.opacity = 0.7 + Math.random() * 0.3;
    container.appendChild(el);

    const duration = 6000 + Math.random() * 4000;
    const drift = (Math.random() - 0.5) * 60;
    setTimeout(() => {
      el.style.transition = `transform ${duration}ms linear, opacity 1.2s`;
      el.style.transform = `translate(${drift}px, -110vh) scale(${0.8 + Math.random() * 0.6}) rotate(${Math.random() * 360}deg)`;
      el.style.opacity = 0.2;
    }, 30);

    setTimeout(() => {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, duration + 2000);

    if (count++ < 32) setTimeout(spawn, 350 + Math.random() * 500);
    else setTimeout(spawn, 1200 + Math.random() * 1200);
  }
  spawn();
}

function showCountdown() {
  const container = document.getElementById('countdown');
  let startParam = getURLParam('start');
  let eventParam = getURLParam('event');
  let startDate = startParam ? new Date(startParam + 'T00:00:00') : new Date('2021-07-17T00:00:00');
  let eventDate = eventParam ? new Date(eventParam + 'T00:00:00') : new Date('2026-07-17T00:00:00');

  function update() {
    const now = new Date();
    let diff = now - startDate;
    let days = Math.floor(diff / (1000 * 60 * 60 * 24));
    let eventDiff = eventDate - now;
    let eventDays = Math.max(0, Math.floor(eventDiff / (1000 * 60 * 60 * 24)));
    let eventHours = Math.max(0, Math.floor((eventDiff / (1000 * 60 * 60)) % 24));
    let eventMinutes = Math.max(0, Math.floor((eventDiff / (1000 * 60)) % 60));
    let eventSeconds = Math.max(0, Math.floor((eventDiff / 1000) % 60));

    container.innerHTML =
      `Llevamos juntos: <b>${days}</b> días<br>` +
      `Nuestro aniversario: <b>${eventDays}d ${eventHours}h ${eventMinutes}m ${eventSeconds}s</b>`;
    container.classList.add('visible');
  }
  update();
  setInterval(update, 1000);
}

// ===== MÚSICA CON AUTOPLAY MEJORADO =====
function playBackgroundMusic() {
  const audio = document.getElementById('bg-music');
  if (!audio) return;

  // Parámetro de música personalizada
  let musicaParam = getURLParam('musica');
  if (musicaParam) {
    musicaParam = decodeURIComponent(musicaParam).replace(/[^\w\d .\-]/g, '');
    audio.src = 'Music/' + musicaParam;
  }

  // Parámetro de YouTube (solo ayuda)
  let youtubeParam = getURLParam('youtube');
  if (youtubeParam) {
    let helpMsg = document.getElementById('yt-help-msg');
    if (!helpMsg) {
      helpMsg = document.createElement('div');
      helpMsg.id = 'yt-help-msg';
      helpMsg.style.position = 'fixed';
      helpMsg.style.right = '18px';
      helpMsg.style.bottom = '180px';
      helpMsg.style.background = 'rgba(255,255,255,0.95)';
      helpMsg.style.color = '#e60026';
      helpMsg.style.padding = '10px 16px';
      helpMsg.style.borderRadius = '12px';
      helpMsg.style.boxShadow = '0 2px 8px #e6002633';
      helpMsg.style.fontSize = '1.05em';
      helpMsg.style.zIndex = 100;
      helpMsg.innerHTML = 'Para usar música de YouTube, descarga el audio, colócalo en la carpeta <b>Music</b> y usa la URL así:<br><br><code>?musica=nombre.mp3</code>';
      document.body.appendChild(helpMsg);
      setTimeout(() => { if(helpMsg) helpMsg.remove(); }, 15000);
    }
  }

  // Configurar volumen y loop
  audio.volume = 0.5;
  audio.loop = true;

  // ESTRATEGIA DE AUTOPLAY MÚLTIPLE
  function attemptPlay() {
    audio.play()
      .then(() => {
        console.log('Música reproduciéndose automáticamente');
        updateMusicButton('🔊');
      })
      .catch(error => {
        console.log('Autoplay bloqueado, esperando interacción:', error);
        // Crear botón si no existe
        createMusicButton();
      });
  }

  // Intentar reproducir inmediatamente
  attemptPlay();

  // También intentar reproducir cuando el usuario interactúe con la página
  const interactEvents = ['click', 'touchstart', 'keydown'];
  const interactHandler = () => {
    audio.play().catch(e => console.log('Error en interacción:', e));
    // Remover eventos después del primer intento
    interactEvents.forEach(event => {
      document.removeEventListener(event, interactHandler);
    });
  };
  
  interactEvents.forEach(event => {
    document.addEventListener(event, interactHandler, { once: true });
  });

  // Botón de control de música
  function createMusicButton() {
    if (document.getElementById('music-btn')) return;
    
    const btn = document.createElement('button');
    btn.id = 'music-btn';
    btn.textContent = audio.paused ? '🔈 Música' : '🔊 Música';
    btn.style.position = 'fixed';
    btn.style.bottom = '18px';
    btn.style.right = '18px';
    btn.style.zIndex = 99;
    btn.style.background = 'rgba(255,255,255,0.9)';
    btn.style.border = 'none';
    btn.style.borderRadius = '24px';
    btn.style.padding = '10px 18px';
    btn.style.fontSize = '1.1em';
    btn.style.cursor = 'pointer';
    btn.style.boxShadow = '0 2px 8px rgba(0,0,0,0.2)';
    
    btn.onclick = () => {
      if (audio.paused) {
        audio.play();
        btn.textContent = '🔊 Música';
      } else {
        audio.pause();
        btn.textContent = '🔈 Música';
      }
    };
    
    document.body.appendChild(btn);
    
    // Actualizar estado del botón cuando cambie el audio
    audio.addEventListener('play', () => { 
      if (btn) btn.textContent = '🔊 Música'; 
    });
    
    audio.addEventListener('pause', () => { 
      if (btn) btn.textContent = '🔈 Música'; 
    });
  }

  function updateMusicButton(icon) {
    let btn = document.getElementById('music-btn');
    if (!btn) {
      createMusicButton();
      btn = document.getElementById('music-btn');
    }
    if (btn) btn.textContent = icon + ' Música';
  }
}

// Inicialización cuando el DOM está listo
window.addEventListener('DOMContentLoaded', () => {
  // Crear contenedor de fotos si no existe
  if (!document.getElementById('photo-container')) {
    const photoContainer = document.createElement('div');
    photoContainer.id = 'photo-container';
    document.body.appendChild(photoContainer);
  }
  
  // Iniciar música
  playBackgroundMusic();
});

// También intentar reproducir cuando la ventana carga
window.addEventListener('load', () => {
  const audio = document.getElementById('bg-music');
  if (audio && audio.paused) {
    audio.play().catch(() => {});
  }
});