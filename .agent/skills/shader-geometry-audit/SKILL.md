---
name: shader-geometry-audit
description: Audita shaders GLSL/WGSL y ciclos de vida de geometría WebGL, Three.js y OpenGL. Úsala cuando el usuario escriba, modifique o depure vertex/fragment shaders, mallas 3D, materiales, texturas, framebuffers o desmontaje de componentes gráficos para prevenir errores de compilación y fugas de memoria GPU.
---

# Auditoría de Shaders y Geometría

Revisa código gráfico y shaders antes o después de implementarlos para garantizar compilación limpia en GPU y liberación explícita de recursos de VRAM al desmontar escenas.

## Flujo de Auditoría

### 1. Validación Sintáctica y de Tipos en Shaders (GLSL / WGSL)
- **Precisión y versiones:** Verifica que exista declaración explícita de precisión (`precision highp float;` o `mediump`) en fragment shaders WebGL/GLES y que `#version` sea siempre la primera línea sin espacios previos.
- **Coincidencia de interfaces:** Comprueba que cada variable `out` / `varying` del vertex shader coincida exactamente en nombre, tipo y calificador (`flat`, `smooth`) con su contraparte `in` / `varying` en el fragment shader.
- **Casteo estricto:** Detecta operaciones implícitas prohibidas en GLSL (ej. sumar `float` con `int` sin `float()`, o inicializar `vec3` con escalares sin constructor explícito).
- **Uniforms y Samplers:** Verifica que los uniforms declarados existan en el código host y que no haya bucles con límites dinámicos no soportados por el perfil del shader.

### 2. Prevención de Fugas de Memoria GPU al Desmontar Escenas
- **Ciclo de vida en componentes (React / Vue / Vanilla / Desktop):** Al desmontar una vista o destruir una escena (`useEffect` cleanup, `onUnmounted`, `dispose()`), verifica que se liberen explícitamente todos los recursos asignados en VRAM:
  - **Geometrías y Buffers:** Llamar a `geometry.dispose()` o `gl.deleteBuffer()` / `gl.deleteVertexArray()`.
  - **Materiales y Programas:** Llamar a `material.dispose()` o `gl.deleteProgram()` + `gl.deleteShader()`.
  - **Texturas y RenderTargets:** Llamar a `texture.dispose()`, `renderTarget.dispose()` o `gl.deleteTexture()` / `gl.deleteFramebuffer()`.
- **Contextos y Animation Frames:** Asegura que se ejecute `cancelAnimationFrame(rafId)` antes de destruir el renderer (`renderer.dispose()`, `renderer.forceContextLoss()`) y que se remuevan listeners de `resize` o `webglcontextlost`.
- **Reutilización vs. Clonación:** Advierte si se instancian geometrías o texturas dentro del bucle de renderizado (`requestAnimationFrame` / `useFrame`) en lugar de memorizarlas fuera del ciclo.

## Formato de Reporte
1. **Errores críticos de compilación GLSL** (bloqueantes).
2. **Riesgos de fuga de VRAM** (recursos huérfanos al desmontar).
3. **Parche corregido** listo para aplicar.
