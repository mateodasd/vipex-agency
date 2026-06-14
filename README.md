# Vipex Agency

Sitio web one-page para **Vipex Agency**, una agencia digital en A Coruña especializada en creación de webs y automatización de procesos con **n8n** para pymes gallegas.

## Estructura

```text
vipex-agency/
├─ index.html
├─ styles.css
├─ script.js
├─ README.md
└─ .gitignore
```

## Tecnologías

- HTML5 semántico
- CSS moderno, responsive y mobile-first
- JavaScript vanilla
- Sin frameworks
- Tipografías desde Google Fonts:
  - Space Grotesk
  - DM Sans
  - JetBrains Mono

## Funcionalidades

- Diseño minimalista en blanco, negro y grises.
- Formulario de captación de leads.
- Scoring automático de leads:
  - `HOT`
  - `WARM`
  - `COLD`
- Envío del formulario por `POST` al webhook de n8n configurado en `script.js`.

## Ejecución local

```bash
cd vipex-agency
python -m http.server 8000
```

Después abre:

```text
http://localhost:8000
```

## Despliegue en GitHub Pages

1. Crea un repositorio en GitHub.
2. Sube estos archivos al repositorio.
3. En GitHub, ve a **Settings → Pages**.
4. En **Build and deployment**, selecciona:
   - Source: `Deploy from a branch`
   - Branch: `main`
   - Folder: `/ (root)`
5. Guarda los cambios.

La web quedará disponible en una URL similar a:

```text
https://TU_USUARIO.github.io/NOMBRE_DEL_REPOSITORIO/
```

## Webhook n8n

El webhook está definido en `script.js`:

```js
const WEBHOOK_URL = "https://miriam-prueba-n8n.2zuobd.easypanel.host/webhook/lead-capture";
```

Si GitHub Pages bloquea el envío por CORS, configura CORS en n8n o usa un endpoint intermedio.

## Licencia

Privado. Uso interno para Vipex Agency.
