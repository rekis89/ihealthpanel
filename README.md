# iHealthPanel

Web gratuita para perder peso con cabeza: plan con fecha meta, menús, rutinas en casa y apoyo diario.
Es estática: sin servidor, sin cuotas y sin librerías externas.

## Probarla en tu ordenador

```powershell
python -m http.server 8771 --bind 127.0.0.1
```

Entra en http://localhost:8771. En `tests.html` están las pruebas de los cálculos, los menús y las rutinas.

## Publicarla gratis en GitHub Pages

1. Crea un repositorio **público**, por ejemplo `ihealthpanel`, y sube todo el contenido de esta carpeta.
2. Sube el código también a la rama `gh-pages`: `git push origin main main:gh-pages`. GitHub Pages publica esa rama.
3. Estará en `https://TU-USUARIO.github.io/ihealthpanel/`.

## Ver tus datos en cualquier navegador

1. Crea otro repositorio **privado**, por ejemplo `ihealthpanel-datos`.
2. En la web: Ajustes → Conectar con GitHub. Crea la llave con acceso **solo** a `ihealthpanel-datos` y permiso *Contents: Read and write*.
3. Elige una contraseña larga y que no uses en otro sitio. Si la olvidas, no se puede recuperar.
4. Descarga `acceso.json` y súbelo a la raíz del repositorio de la **web**. Desde entonces, otro dispositivo solo pide la contraseña.

`acceso.json` contiene la llave cifrada y es público: cualquiera puede descargarlo e intentar adivinar la contraseña. Por eso debe ser larga.
Cuando la llave caduque, desconecta, conecta con una nueva y vuelve a subir `acceso.json`.

Quien visite la web sin tu contraseña puede usarla con sus propios datos, que se quedan en su navegador.

## Ficheros

| Fichero | Qué hace |
|---|---|
| `js/plan.js` | Calorías, ritmo seguro, fecha meta y tendencia |
| `js/recetas.js` | Ingredientes, recetas, menú semanal y compra |
| `js/platos.js` | Platos de casa, dieta por raciones y su menú |
| `js/diario.js` | Alimentos y cálculos del diario de comidas |
| `js/ejercicios.js` | Ejercicios, zonas que cargan y rutinas |
| `js/dibujos.js` | Dibujos de los ejercicios y enlace a vídeos |
| `js/coach.js` | Guías de apoyo, mensajes y logros |
| `js/boveda.js` | Datos locales, cifrado y sincronización |
| `js/app.js` | Pantallas |

Los valores nutricionales son aproximados. iHealthPanel es orientación general para personas adultas, no consejo médico.
