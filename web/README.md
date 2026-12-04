# Web de La Cuenta Pendiente

Copia de trabajo del código de cuenta-pendiente.es (no se despliega desde aquí):

- `plantilla.html`: plantilla actual de la web (se sube con `PUT /api/plantilla`).
- `plantilla_29n.html`: plantilla de la web electoral anterior al 29-N.
- `admin/`: panel de edición (`/admin`).
- `gobierno_compromisos.py` y `build_gobierno.py`: generan las promesas de PP y Vox (`base.gobierno` del contenido y `medidas/compromisos.yaml`).
- `nl_deploy.py`: despliegue del panel en Netlify reutilizando las funciones publicadas. Lee las claves de un `secrets.json` local que nunca se sube.
