# Guía Para Actualizar Google Sheets

Esta hoja funciona como el panel de administración del asistente.

Los cambios pueden tardar unos minutos en reflejarse porque el sistema usa caché para no consultar Google Sheets en cada mensaje.

Para clientes reales, esta hoja es lo que debe editar el dueño del negocio. Los archivos locales en `businesses/{negocio}/setup` y `businesses/{negocio}/knowledge` son para demos, respaldo o configuración inicial.

## Qué Puedes Actualizar

- Precios.
- Productos disponibles o no disponibles.
- Preguntas frecuentes.
- Promociones.
- Información básica del negocio.
- Reglas simples del asistente.

## Campos Recomendados En Business_Info

En la pestaña `Business_Info`, usa estas filas en la columna `Field`:

- `Name`
- `Type`
- `Description`
- `Hours`
- `Address`
- `PaymentMethods`
- `Delivery`
- `ServiceArea`
- `Phone`

## Cómo Cambiar Un Precio

1. Abre la pestaña `Menu`.
2. Busca el producto.
3. Cambia el valor en la columna `Price`.
4. Usa solo números. Ejemplo: `65`.

Si el precio está vacío o no es válido, el asistente no mencionará ese precio.

## Cómo Marcar Un Producto Como No Disponible

1. Abre la pestaña `Menu`.
2. Busca el producto.
3. Cambia la columna `Available` a `NO`.

Para volverlo a mostrar, cambia `Available` a `YES`.

## Cómo Agregar Una FAQ

1. Abre la pestaña `FAQs`.
2. Agrega una nueva fila.
3. Escribe la pregunta en `Question`.
4. Escribe la respuesta en `Answer`.
5. Escribe `YES` en `Active`.

## Cómo Desactivar Una FAQ

1. Abre la pestaña `FAQs`.
2. Busca la pregunta.
3. Cambia `Active` a `NO`.

No borres la fila si crees que la puedes usar después.

## Cómo Agregar Una Promo

1. Abre la pestaña `Promos`.
2. Agrega una fila nueva.
3. Escribe el nombre en `PromoName`.
4. Escribe la descripción en `Description`.
5. Escribe `YES` en `Active`.
6. Opcionalmente usa `StartDate` y `EndDate` con formato `YYYY-MM-DD`.

Si la fecha no es válida, el sistema ignorará esa promoción.

## Qué No Debes Editar

- No renombres las pestañas.
- No renombres las columnas.
- No borres columnas requeridas.
- No cambies el orden si no sabes qué estás haciendo.
- No escribas precios con texto largo.

## Si Cometes Un Error

- Revisa si cambiaste una columna o pestaña por accidente.
- Regresa el valor anterior si lo recuerdas.
- Avísale al desarrollador si el bot dejó de responder algo importante.
- Espera unos minutos si acabas de corregirlo, porque puede seguir activa la caché.
