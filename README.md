# Práctica 4 LAB - Desarrollo de Soluciones en la Nube

**Alumno:** Jefferson Rojas Sosa 
**Curso:** Desarrollo de Soluciones en la Nube  
**Periodo:** 2025-2

## 📋 Descripción
Aplicación web desarrollada en **Node.js (Express)** que implementa un sistema de autenticación seguro con **Verificación de 2 Pasos (2FA)** utilizando Google Authenticator.

La infraestructura incluye:
*   **Backend:** Node.js + Express
*   **Base de Datos:** MySQL (Conectada vía Docker y preparada para AWS RDS)
*   **Contenerización:** Docker y Docker Compose

## 🚀 Requisitos Previos
*   Docker y Docker Compose instalados.
*   Node.js (Opcional, si se quiere correr sin Docker).
*   App Google Authenticator en el celular.

## 🛠️ Instalación y Ejecución

### Opción A: Usando Docker (Recomendada)
Esta opción levanta tanto la aplicación como la base de datos automáticamente.

1.  **Clonar el repositorio:**
    ```bash
    git clone https://github.com/jeffersonrojas150/PC04-DSN.git
    cd lab-cloud-2fa
    ```

2.  **Construir y levantar los contenedores:**
    ```bash
    docker-compose up --build
    ```

3.  **Acceder a la aplicación:**
    Abrir el navegador en: `http://localhost:3000`

### Opción B: Ejecución Manual (Local)
Si ya tienes una base de datos MySQL corriendo:

1.  Instalar dependencias:
    ```bash
    npm install
    ```
2.  Configurar variables de entorno (o editar `server.js`).
3.  Iniciar:
    ```bash
    npm start
    ```


## 📂 Estructura del Proyecto
*   `/views` - Plantillas EJS (Frontend)
*   `/public` - Estilos CSS
*   `server.js` - Lógica del servidor y autenticación
*   `Dockerfile` - Configuración de imagen de la App
*   `docker-compose.yml` - Orquestación de servicios