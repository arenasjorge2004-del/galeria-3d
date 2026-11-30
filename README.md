# Galería de Arte Virtual 3D

Proyecto final de la asignatura **Graficación por Computadora** (Semestre Agosto–Diciembre 2026), desarrollado en la **Escuela Superior de Cómputo (ESCOM)** del **Instituto Politécnico Nacional (IPN)**.

## Descripción General
Entorno virtual tridimensional interactivo de una sala de exposición museográfica renderizado en tiempo real sobre WebGL mediante Three.js. Permite al usuario desplazarse en primera persona, alternar condiciones de iluminación ambiental (Modo Día / Modo Noche), observar sombras suaves proyectadas por reflectores físicos en el techo, interactuar con obras mediante lanzamiento de rayos (*Raycasting*) y consultar fichas técnicas detalladas.

## Integrante y Datos Académicos
* **Integrante:** Jorge Alberto Arenas Hidalgo
* **Programa Educativo:** Ingeniería en Sistemas Computacionales
* **Unidad Académica:** Escuela Superior de Cómputo (ESCOM - IPN)
* **Asignatura:** Graficación por Computadora
* **Profesora:** Dra. / Prof. Rosaura Palma Orozco
* **Semestre:** Agosto–Diciembre 2026

## Tecnologías y Técnicas de Graficación Utilizadas
* **Motor Gráfico:** Three.js (WebGL 2.0)
* **Empaquetador y Servidor de Desarrollo:** Vite + JavaScript ES6 Modular
* **Técnicas de Graficación Implementadas:**
  * Modelado 3D paramétrico y compuesto (TorusKnotGeometry, cilindros, marcos, pedestales, bancas y reflectores de techo).
  * Transformaciones geométricas (THREE.Group, traslaciones, rotaciones locales/mundiales y lookAt).
  * Iluminación dinámica (AmbientLight, DirectionalLight y 7 SpotLight individuales con conmutación Día/Noche).
  * Sombras en tiempo real (PCFSoftShadowMap).
  * Texturizado híbrido: mapeo de texturas externas (TextureLoader) y generación procedimental de duela de madera mediante HTML5 Canvas 2D (CanvasTexture).
  * Navegación FPS (PointerLockControls) y detección de colisiones mediante cajas envolventes alineadas a los ejes (AABB).
  * Selección de objetos 3D en tiempo real mediante THREE.Raycaster.

## Estructura del Proyecto
- index.html: Contenedor principal del lienzo WebGL
- package.json: Dependencias y scripts de Vite / Three.js
- README.md: Documentación del repositorio
- src/main.js: Orquestador, controles FPS, colisiones y bucle de animación
- src/scene.js: Escena, cámara perspectiva, renderizador y luces generales
- src/textures.js: Generador procedimental de textura de madera
- src/architecture.js: Sala, muros, techo, proyectores físicos y bancas con AABB
- src/artworks.js: Escultura central y catálogo de 6 obras enmarcadas
- src/ui.js: Interfaz HUD, pantalla de bienvenida, mira y modal de ficha técnica

## Instrucciones de Instalación y Ejecución
1. Clonar el repositorio: git clone [https://github.com/arenasjorge2004-del/galeria-3d.git](https://github.com/arenasjorge2004-del/galeria-3d.git)
2. Entrar al directorio: cd galeria-3d
3. Instalar dependencias: npm install
4. Ejecutar el servidor local: npm run dev
5. Abrir en el navegador: http://localhost:5173/

## Controles de Usuario
* **Clic en pantalla:** Bloquear cursor e iniciar recorrido en primera persona.
* **W, A, S, D o Flechas:** Desplazamiento dentro de la sala.
* **Ratón:** Rotación de cámara (360°).
* **E:** Abrir / cerrar ficha técnica detallada de la obra apuntada.
* **L:** Alternar iluminación entre Modo Día y Modo Noche.
* **ESC:** Pausar recorrido y liberar cursor.

## Atribución de Recursos Externos
* **Texturas de obras pictóricas:** Imágenes de dominio libre obtenidas a través de Picsum Photos (IDs: 1015, 1018, 1025, 1031, 1039, 1043).
* **Textura de piso de madera:** Generada de forma procedimental mediante código propio en HTML5 Canvas 2D (src/textures.js).
