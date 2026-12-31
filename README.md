# Portafolio de Henry Rivera

Sitio personal estático, responsive y sin paso de compilación.

## Ejecutar localmente

```bash
python3 -m http.server 8080
```

Luego abre `http://localhost:8080`.

## Estructura

- `index.html`: contenido y estructura semántica.
- `proyectos.html`: galería completa con filtros y fichas de cada proyecto.
- `projects.css` y `projects.js`: presentación de proyectos, rotación y fichas ampliables.
- `styles.css`: sistema visual, responsive y temas claro/oscuro.
- `script.js`: navegación móvil, tema, estados activos y apariciones progresivas.
- `robots.txt`: acceso básico para rastreadores.
- `site.webmanifest` y `assets/favicon/`: identidad de navegador, iOS y Android.
- `assets/projects/`: capturas WebP optimizadas y variantes responsive.
- `assets/fonts/`: Bricolage Grotesque, DM Sans y Caveat en WOFF2 con sus licencias.
- `hero-cherries.js`: interacción con las cerezas dibujadas en SVG en `index.html`.
- `assets/hero/`: imágenes de la portada anterior, conservadas como referencia.

## Interacción de la portada

Las cerezas siguen el puntero en equipos con ratón. Un clic, un toque o las teclas Intro y Espacio alternan las gafas de sol. Con movimiento reducido se conserva el cambio de expresión y se desactivan el salto y el seguimiento del puntero.

El enlace «Sobre mí» lleva a la biografía, donde el botón «Ver mi credencial» abre la tarjeta personal.

## Presentación de proyectos

La portada muestra LitosCAM, BlackSoul, Lils, Coca-Cola Eventos y Rudolft en una selección que rota cada 6,5 segundos mientras está visible. En pantallas táctiles, desliza la imagen o el texto hacia la izquierda para avanzar o hacia la derecha para retroceder. También puedes usar los botones, los selectores y el teclado. Cambiar de proyecto manualmente pausa la rotación. Con movimiento reducido, la rotación comienza en pausa y los cambios son instantáneos.

La galería de `proyectos.html` contiene los ocho proyectos y filtros por Interfaces, UX/UI y Sistemas. Sus fichas tienen enlaces directos, por ejemplo `proyectos.html#lils`, y admiten el botón Atrás del navegador. El video de Lils se carga al reproducirlo. Sin JavaScript, las imágenes y descripciones siguen disponibles.

Para agregar un proyecto, añade una tarjeta con su categoría y plantilla de detalle en `proyectos.html`, y actualiza los contadores. La selección de la portada se mantiene de forma independiente en `index.html`.

## Datos pendientes antes de publicar

- Añadir el CV real antes de mostrar un botón de descarga.
- Confirmar el dominio para agregar canonical, sitemap y datos estructurados con URLs absolutas.
- Agregar una imagen social (`og:image`) y, si se desea, una fotografía profesional.
