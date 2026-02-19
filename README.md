# UMMIA - Prueba Técnica Frontend Senior

¡Hola! Este es el repositorio para la prueba técnica de la plataforma educativa multi-tenant UMMIA.
El proyecto está enfocado en demostrar buenas prácticas de arquitectura frontend, código limpio, y un manejo sólido de React.

## Stack Tecnológico

- **Framework**: React 19 + TypeScript
- **Herramienta de Build**: Vite
- **Estilos**: Tailwind CSS v4 (cero clases CSS personalizadas, todo nativo)
- **Estado y Fetching**: Custom hooks diseñados desde cero (sin depender de bibliotecas externas pesadas).

## Cómo correr el proyecto localmente

Sigue estos pasos para levantar el entorno de desarrollo:

1. **Instala las dependencias:**
   Abre una terminal en la raíz del proyecto y corre:

   ```bash
   npm install
   ```

2. **Levanta el servidor de desarrollo:**
   Una vez instaladas las dependencias, inicia Vite con:

   ```bash
   npm run dev
   ```

3. **Ver la aplicación:**
   Abre tu navegador y entra a `http://localhost:5173`. ¡Eso es todo!

## Notas Adicionales sobre la Configuración

- **Datos Mockeados:** Para cumplir con los requisitos de la prueba sin necesidad de configurar un backend real en AWS Amplify, la app consume la data desde el archivo `src/mocks/mockOA.json`. Toda la lógica de simulación de latencia y paginación vive en `src/mocks/mockOA.ts`.
- **TypeScript & moduleResolution:** Se ajustó el `tsconfig.app.json` habilitando `"resolveJsonModule": true` para poder importar y consumir la data del mock de forma nativa.
- **Documentación Técnica:** Revisar el archivo `DOCUMENTO_TECNICO.md` incluido en la raíz del proyecto para leer las respuestas a las preguntas de arquitectura, diseño de base de datos (Single Table Design) y escalabilidad.

---
*Prueba desarrollada por Daniel Ramos*
