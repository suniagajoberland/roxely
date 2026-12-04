document.addEventListener("DOMContentLoaded", function () {
  const grid = document.getElementById("gridPortafolio");
  if (!grid) return;

  const botones = document.querySelectorAll(".filtro-btn");

  // Redes sociales
  const videosRedes = [
    "assets/video/Redes_Sociales/Alto Japón 1.mp4",
    "assets/video/Redes_Sociales/Alto Japón 2.mp4",
    "assets/video/Redes_Sociales/Alto Japon 3.mp4",
    "assets/video/Redes_Sociales/Atelier Milano .mp4",
    "assets/video/Redes_Sociales/Bon O Bon 4.mp4",
    "assets/video/Redes_Sociales/Churu despedida.mp4",
    "assets/video/Redes_Sociales/Copas Bon O Bon.mp4",
    "assets/video/Redes_Sociales/Fai 1.mp4",
    "assets/video/Redes_Sociales/Fai 2.mp4",
    "assets/video/Redes_Sociales/Selz .mp4",
    "assets/video/Redes_Sociales/selz 2.mp4",
    "assets/video/Redes_Sociales/Suerox .mp4",
    "assets/video/Redes_Sociales/Triden 3.mp4",
    "assets/video/Redes_Sociales/Trident RRSS.mp4",
    "assets/video/Redes_Sociales/Yincana Bon.mp4",
  ];

  // Corporativo
  const videosCorporativos = [
    "assets/video/corportaivo/Minina.mp4",
    "assets/video/corportaivo/Trident 1.mp4",
    "assets/video/corportaivo/Truck Fest.mp4",
    "assets/video/corportaivo/Andes Maq Evento .mp4",
    "assets/video/corportaivo/EPYSA.mp4",
    "assets/video/corportaivo/Galaxi .mp4",
    "assets/video/corportaivo/Audax.mp4",
  ];

  const etiquetas = {
    redes: "Redes Sociales",
    corporativo: "Corporativo",
  };

  const lista = [
    ...videosRedes.map((src) => ({ src, categoria: "redes" })),
    ...videosCorporativos.map((src) => ({ src, categoria: "corporativo" })),
  ];

  // Solo un video puede reproducirse a la vez
  let videoActivo = null;

  function pausarVideoActivo() {
    if (!videoActivo) return;
    videoActivo.pause();
    videoActivo.currentTime = 1;
    const itemAnterior = videoActivo.closest(".video-item");
    if (itemAnterior) itemAnterior.classList.remove("video-playing");
    videoActivo = null;
  }

  function crearVideoItem({ src, categoria }) {
    const item = document.createElement("div");
    item.className = "video-item";
    item.dataset.categoria = categoria;

    item.innerHTML = `
      <span class="video-badge">${etiquetas[categoria]}</span>
      <div class="play-overlay">
        <div class="play-icon"><i class="fas fa-play"></i></div>
      </div>
      <video preload="metadata" loop playsinline>
        <source src="${src}" type="video/mp4">
      </video>
    `;

    const video = item.querySelector("video");

    // Mostrar frame del segundo 1 como portada
    video.addEventListener("loadedmetadata", () => {
      try {
        video.currentTime = 1;
      } catch (e) {}
    });

    item.addEventListener("click", () => {
      if (videoActivo === video && !video.paused) {
        pausarVideoActivo();
        return;
      }

      pausarVideoActivo();

      videoActivo = video;
      item.classList.add("video-playing");
      video.currentTime = 0;
      const intento = video.play();
      if (intento && typeof intento.catch === "function") {
        intento.catch(() => {});
      }
    });

    grid.appendChild(item);
  }

  function aplicarFiltro(filtro) {
    botones.forEach((boton) => {
      const activo = boton.dataset.filtro === filtro;
      boton.classList.toggle("is-active", activo);
      boton.setAttribute("aria-selected", activo ? "true" : "false");
    });

    grid.querySelectorAll(".video-item").forEach((item) => {
      const mostrar =
        filtro === "todos" || item.dataset.categoria === filtro;
      item.style.display = mostrar ? "" : "none";
    });

    // Si el video activo deja de estar visible, lo pausamos
    if (videoActivo && filtro !== "todos") {
      const itemActivo = videoActivo.closest(".video-item");
      if (itemActivo && itemActivo.dataset.categoria !== filtro) {
        pausarVideoActivo();
      }
    }
  }

  function actualizarHash(filtro) {
    if (!window.history || !history.replaceState) return;
    if (filtro === "todos") {
      history.replaceState(null, "", location.pathname + location.search);
    } else {
      history.replaceState(null, "", "#" + filtro);
    }
  }

  botones.forEach((boton) => {
    boton.addEventListener("click", () => {
      aplicarFiltro(boton.dataset.filtro);
      actualizarHash(boton.dataset.filtro);
    });
  });

  // Renderizar todo el portafolio
  grid.innerHTML = "";
  lista.forEach(crearVideoItem);

  // Filtro inicial y cambios de hash desde el menú (#redes / #corporativo)
  const aplicarFiltroDesdeHash = () => {
    const hash = location.hash.replace("#", "");
    aplicarFiltro(
      hash === "redes" || hash === "corporativo" ? hash : "todos"
    );
  };

  aplicarFiltroDesdeHash();
  window.addEventListener("hashchange", aplicarFiltroDesdeHash);
});
