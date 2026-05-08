# START HERE

Esta carpeta es el espacio editable de un negocio.

La idea es que todo lo que cambia por cliente viva aquí, no mezclado con el backend.

## 1. setup

Edita esta carpeta para configurar el negocio y las reglas del bot:

```text
setup/business_profile.json
setup/bot_rules.md
```

`business_profile.json` contiene datos base:

- Nombre del negocio
- Tipo de negocio
- Horario
- Dirección
- Métodos de pago
- Entrega o zona de servicio
- Teléfono

`bot_rules.md` contiene reglas como:

- Qué debe decir el bot
- Qué nunca debe decir
- Cuándo debe mandar con una persona
- Reglas de pedidos, citas o leads

## 2. knowledge

Edita esta carpeta para alimentar al bot con información del negocio:

```text
knowledge/menu.json
knowledge/faqs.md
```

`menu.json` contiene productos, servicios, precios y disponibilidad.

`faqs.md` contiene preguntas frecuentes y respuestas.

## Recomendación Para Clientes Reales

Para un cliente real, lo más fácil para el dueño es editar Google Sheets.

Estos archivos locales sirven para:

- Demos
- Fallback si Google Sheets falla
- Clientes muy simples
- Versionar la configuración base del negocio

Si el dueño no sabe editar JSON, no le des acceso directo a estos archivos. Dale Google Sheets.
