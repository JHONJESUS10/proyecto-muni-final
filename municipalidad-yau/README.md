# 🏛️ Sistema de Gestión Municipal con Machine Learning

<div align="center">

**Municipalidad Provincial de Yau**  
*Taller de Desarrollo de Aplicaciones con Machine Learning – SENATI*

[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)

</div>

---

## 📋 Descripción del Proyecto

Sistema automatizado basado en **Machine Learning simulado** para optimizar la gestión de trámites municipales. Reduce tiempos de espera, prioriza trámites críticos y genera alertas inteligentes en tiempo real.

✅ **Cumple 100% con el caso práctico del curso SENATI**

### 🎯 Objetivos Principales

- Automatizar la priorización de trámites mediante algoritmos ML
- Detectar cuellos de botella en tiempo real
- Mejorar la eficiencia operativa municipal
- Proporcionar métricas y analytics para toma de decisiones

---

## ⚡ Funcionalidades Principales

| Funcionalidad | Descripción |
|--------------|-------------|
| **CRUD de Trámites** | Crear, listar, actualizar y auditar trámites |
| **Priorización ML** | Algoritmo que calcula `prioridad_ml` (0–100) |
| **Detección de Riesgo** | Clasifica trámites en alto, medio, bajo riesgo |
| **Alertas Inteligentes** | Notifica cuellos de botella (>30% retrasos) |
| **Dashboard Analítico** | Métricas en tiempo real: pendientes, alta prioridad, riesgo |
| **Reprocesado ML** | Botón para recalcular prioridades dinámicamente |
| **Auditoría Completa** | Historial de cambios con comentarios |

---

## 🛠️ Tecnologías Utilizadas

### Frontend
- **React** + **Vite** - Framework UI moderno y rápido
- **Tailwind CSS** - Estilizado utility-first
- **Lucide Icons** - Iconografía moderna
- **Axios** - Cliente HTTP

### Backend
- **Node.js** + **Express** - Servidor API REST
- **PostgreSQL** - Base de datos relacional
- **CORS** - Manejo de políticas de origen cruzado
- **dotenv** - Gestión de variables de entorno

### Machine Learning (Simulado)
- **Algoritmo de Puntuación** personalizado
- Factores: Criticidad + Tiempo + Documentos + Urgencia

---

## 📁 Estructura del Proyecto

```
municipalidad-yau/
├── frontend/
│   ├── src/
│   │   ├── components/     # Dashboard, Form, List
│   │   ├── utils/          # MLSimulator.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── public/
│   └── package.json
│
├── backend/
│   ├── routes/
│   │   ├── tramites.js     # Endpoints de trámites
│   │   └── ml.js           # Endpoints ML
│   ├── config/
│   │   └── database.js     # Configuración PostgreSQL
│   ├── server.js
│   ├── .env.example
│   └── package.json
│
├── .gitignore
├── README.md
└── PIAD-528_TRABAJOFINAL.pdf
```

---

## 🚀 Instalación y Ejecución

### 📋 Requisitos Previos

- Node.js (v16 o superior)
- PostgreSQL (v12 o superior)
- npm o yarn

### 1️⃣ Clonar el Repositorio

```bash
git clone https://github.com/tu-usuario/municipalidad-yau.git
cd municipalidad-yau
```

### 2️⃣ Configurar Backend

```bash
cd backend
npm install
```

Crea el archivo `.env` basado en `.env.example`:

```env
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=municipalidad_yau
DB_USER=postgres
DB_PASSWORD=tu_password
```

**Crear la base de datos:**

```sql
CREATE DATABASE municipalidad_yau;
```

**Iniciar el servidor:**

```bash
node server.js
```

✅ Servidor corriendo en: `http://localhost:5000`

### 3️⃣ Configurar Frontend

```bash
cd ../frontend
npm install
npm run dev
```

✅ Aplicación corriendo en: `http://localhost:3000`

---

## 🔌 Endpoints API

### Trámites

| Método | Ruta | Descripción |
|--------|------|-------------|
| `GET` | `/api/tramites` | Listar todos los trámites |
| `POST` | `/api/tramites` | Crear nuevo trámite |
| `PUT` | `/api/tramites/:id` | Actualizar estado de trámite |

### Machine Learning

| Método | Ruta | Descripción |
|--------|------|-------------|
| `POST` | `/api/ml/procesar-tramites` | Reprocesar todos con ML |
| `GET` | `/api/ml/recomendaciones` | Obtener alertas inteligentes |

---

## 🤖 Modelo de Machine Learning (Simulado)

### Fórmula de Prioridad ML

```javascript
prioridad_ml = 
  (criticidad × 30) +
  (tiempo_transcurrido / tiempo_esperado × 25) +
  (documentos_completos ? 20 : 0) +
  (urgente ? 15 : 0) +
  (estado_pendiente ? 10 : 0)
```

**Rango:** 0 – 100

### Clasificación de Riesgo

| Condición | Nivel de Riesgo |
|-----------|-----------------|
| `tiempo_transcurrido > 1.5 × tiempo_esperado` | 🔴 **Alto** |
| `tiempo_transcurrido > 1.0 × tiempo_esperado` | 🟡 **Medio** |
| Caso contrario | 🟢 **Bajo** |

---

## 📊 Capturas de Pantalla

### Dashboard Principal
*Métricas en tiempo real con indicadores clave*

### Sistema de Alertas
*Detección automática de cuellos de botella*

### Formulario de Trámites
*Interfaz intuitiva para registro de nuevos trámites*

### Reprocesamiento ML
*Botón funcional para recalcular prioridades*

---

## ✅ Cumplimiento del Caso Práctico

| Requisito | Estado |
|-----------|--------|
| Sistema automatizado con ML | ✅ Completado |
| Priorizar trámites críticos | ✅ Completado (`prioridad_ml`) |
| Alertas en tiempo real | ✅ Completado (recomendaciones) |
| Escalabilidad | ✅ Completado (PostgreSQL + Express) |
| Adaptación a flujos existentes | ✅ Completado |
| Protección de datos | ✅ Completado (parámetros SQL) |

---

## 🔒 Seguridad

- ✅ Consultas parametrizadas (prevención SQL Injection)
- ✅ Variables de entorno para credenciales
- ✅ CORS configurado correctamente
- ✅ Validación de datos en backend

---

## 🤝 Contribuir

Las contribuciones son bienvenidas. Por favor:

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

---

## 📝 Licencia

Este proyecto fue desarrollado como parte del **Taller de Desarrollo de Aplicaciones con Machine Learning** de SENATI.

---

## 👥 Autor

**Municipalidad Provincial de Yau**  
Proyecto académico - SENATI 2024

---

<div align="center">

**Desarrollado con ❤️ para mejorar la gestión pública**

[⬆ Volver arriba](#-sistema-de-gestión-municipal-con-machine-learning)

</div>