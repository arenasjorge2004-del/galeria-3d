export function createGalleryUI() {
  const blocker = document.createElement('div');
  blocker.style.cssText = `
    position: absolute; top: 0; left: 0; width: 100%; height: 100%;
    background: rgba(10, 10, 15, 0.85); color: #fff; display: flex;
    flex-direction: column; justify-content: center; align-items: center;
    font-family: sans-serif; text-align: center; z-index: 200; cursor: pointer;
  `;
  blocker.innerHTML = `
    <h1 style="font-size: 36px; margin-bottom: 10px; color: #00a8ff;">Galería de Arte Virtual 3D</h1>
    <p style="font-size: 18px; margin-bottom: 25px; color: #ccc;">Haz clic en cualquier lugar para comenzar el recorrido</p>
    <div style="background: rgba(255,255,255,0.1); padding: 15px 30px; border-radius: 10px; font-size: 14px; line-height: 1.8;">
      <strong>W, A, S, D</strong> o <strong>Flechas</strong>: Caminar<br>
      <strong>Ratón</strong>: Mirar alrededor<br>
      <strong>Tecla E</strong>: Inspeccionar ficha detallada de la obra<br>
      <strong>Tecla L</strong>: Cambiar iluminación (Día / Noche)<br>
      <strong>ESC</strong>: Pausar / Liberar cursor
    </div>
  `;
  document.body.appendChild(blocker);

  const hudHint = document.createElement('div');
  hudHint.style.cssText = `
    position: absolute; top: 15px; left: 15px; padding: 8px 14px;
    background: rgba(0, 0, 0, 0.65); color: #eee; font-family: sans-serif;
    font-size: 13px; border-radius: 6px; pointer-events: none; z-index: 100;
  `;
  hudHint.textContent = "Iluminación: MODO DÍA ('L') | Apunta a una obra y presiona 'E' para detalles";
  document.body.appendChild(hudHint);

  const crosshair = document.createElement('div');
  crosshair.style.cssText = `
    position: absolute; top: 50%; left: 50%; width: 8px; height: 8px;
    background: #ffffff; border: 1px solid #000000; border-radius: 50%;
    transform: translate(-50%, -50%); pointer-events: none; z-index: 100;
  `;
  document.body.appendChild(crosshair);

  const infoCard = document.createElement('div');
  infoCard.style.cssText = `
    position: absolute; bottom: 30px; left: 50%; transform: translateX(-50%);
    padding: 12px 24px; background: rgba(0, 0, 0, 0.85); color: #ffffff;
    font-family: sans-serif; font-size: 16px; border-radius: 8px;
    border: 1px solid #00a8ff; text-align: center; display: none;
    pointer-events: none; z-index: 100;
  `;
  document.body.appendChild(infoCard);

  const detailModal = document.createElement('div');
  detailModal.style.cssText = `
    position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);
    width: 420px; max-width: 90%; padding: 24px;
    background: rgba(12, 16, 24, 0.94); color: #ffffff;
    font-family: sans-serif; border-radius: 12px; border: 2px solid #00a8ff;
    box-shadow: 0 10px 30px rgba(0,0,0,0.7); display: none; z-index: 150;
  `;
  document.body.appendChild(detailModal);

  return { blocker, hudHint, infoCard, detailModal };
}
