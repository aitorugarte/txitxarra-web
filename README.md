# txitxarra-web

Capa de diseño de [txitxarra.com](https://www.txitxarra.com), la web de Inmobiliaria Txitxarra (Santurtzi).

La web está hecha con Inmoweb PRO. Este repositorio no es la web entera: son dos archivos que se cargan encima de la plantilla y cambian su aspecto. Los anuncios, las fotos y los textos se siguen gestionando en el panel de Inmoweb.

| Archivo | Qué hace |
|---|---|
| `txitxarra.css` | Colores, letra, tarjetas, menú, pie y adaptación a móvil y tableta |
| `txitxarra.js` | Formulario corto, textos alternativos de las fotos, accesibilidad y datos estructurados para Google |

## Qué trae la v1.1.0 (enero de 2027)

- **Diseño:** un solo azul (`#164B7F`), letras Bitter y Karla, botones grandes en el móvil y nada escrito entero en mayúsculas.
- **Portada:** foto del puerto de Santurtzi, buscador debajo y una sección con los datos de la oficina.
- **Tarjetas:** precio, habitaciones, baños y metros a la vista.
- **¿Vendes o alquilas?:** formulario corto en `/contact/#vender`. Usa el formulario de contacto de Inmoweb, así que las peticiones llegan al panel como siempre. El formulario largo (`/form_captacion/`) sigue existiendo y lleva arriba un botón al corto.
- **Google y accesibilidad:** datos de la agencia y de los inmuebles en formato estructurado, fotos con descripción y uso con teclado.

## Cómo se pone en la web

En Inmoweb: Web › Configuración › Scripts personalizados › «Sin cookies» › Head script. Se pega **debajo** de lo que ya haya, sin borrarlo:

```html
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bitter:wght@500;600;700&display=swap">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/aitorugarte/txitxarra-web@v1.1.0/txitxarra.css">
<script src="https://cdn.jsdelivr.net/gh/aitorugarte/txitxarra-web@v1.1.0/txitxarra.js"></script>
```

La foto de portada y la sección de la oficina se ponen aparte, en el panel.

**Para quitarlo:** se borran esas tres líneas y la web vuelve al aspecto de la plantilla.

## Cómo se cambia algo

1. Editar los archivos y subirlos a `main`.
2. Crear una etiqueta nueva (`v1.1.1`, `v1.2.0`…). No se mueven las que ya existen, porque jsDelivr las guarda en caché.
3. Cambiar el número de versión en las tres líneas del panel.

Las versiones de agosto de 2026 siguen en las etiquetas `v1.0.0` a `v1.0.6`.

El repositorio es público porque jsDelivr tiene que poder leerlo. No se suben claves, datos de clientes ni notas internas.

## Foto de portada

«[Santurtzi port 2](https://commons.wikimedia.org/wiki/File:Santurtzi_port_2.jpg)», de Tiia Monto, con licencia [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/deed.es), recortada. No está en este repositorio. Hay que citarla en la web mientras se use.
