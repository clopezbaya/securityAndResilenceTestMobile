# 🛡️ MCP: Mobile Wallet Security & Resilience Auditor (AI-Augmented)

Este proyecto es un **Mobile Control Program (MCP)** de nivel profesional diseñado para auditar la seguridad y resiliencia de aplicaciones de billetera móvil. Utiliza un enfoque híbrido de ejecución determinística y análisis cognitivo mediante **IA (Gemini)** para detectar vulnerabilidades críticas bajo los estándares de **OWASP Mobile Top 10**.

## 🚀 Capacidades de Auditoría

A diferencia de un test funcional, este MCP realiza ataques controlados:
*   **Análisis Cognitivo de Logs (Gemini AI):** Escanea miles de líneas de logs buscando fugas de tokens y secretos que un script normal no vería.
*   **Detección de "Token Zombie":** Valida si la sesión persiste en el servidor tras el timeout de la UI.
*   **Auditoría Visual:** Verifica el blindaje contra malware de grabación de pantalla.
*   **Chaos Engineering:** Evaluación de integridad ante cierres forzados del sistema.

---

## 📋 Configuración Obligatoria (IMPORTANTE)

Para que el MCP funcione correctamente en tu entorno, debes configurar el archivo de ambiente.

### 1. Levantar el Emulador
Antes de correr cualquier comando, **debes tener el emulador Android encendido y listo**.

### 2. Obtener el ID del Dispositivo
Ejecuta el siguiente comando en tu terminal para ver el nombre de tu emulador:
```bash
adb devices
```
*(Típicamente verás algo como `emulator-5554`)*.

### 3. Configurar el archivo `.env`
Crea o edita el archivo `.env` en la raíz del proyecto y copia el ID de tu emulador:

```env
# ID obligatorio de tu emulador (obtenido con adb devices)
ANDROID_DEVICE_ID=emulator-5554

# Clave de API para el cerebro de IA (Gemini)
GEMINI_API_KEY=tu_clave_aqui

# Modelo de IA a utilizar
GEMINI_MODEL=gemini-1.5-flash
```

---

## ▶️ Protocolo de Ejecución

1.  **Iniciar Servidor Appium:**
    Abre una terminal independiente y ejecuta:
    ```bash
    appium
    ```

2.  **Lanzar la Auditoría:**
    En otra terminal, instala y ejecuta:
    ```bash
    npm install
    npm run test
    ```

---

## 🔍 Flujo Lógico del MCP (Paso a Paso)

1.  **Fase de Handshake:** El MCP se conecta al `ANDROID_DEVICE_ID` configurado en tu `.env`.
2.  **Navegación de Entrada:** Supera el splash screen y hace clic en **"Ya tengo cuenta "** automáticamente.
3.  **Auditoría de Inactivity:** Espera los 180s (parametrizables en `testData.json`).
4.  **Bypass Attack:** Intenta entrar al Home sin clave tras el timeout para detectar el "Token Zombie".
5.  **AI Intelligence Analysis:** Envía los logs a Gemini para un escaneo de ciberseguridad profunda.
6.  **Reporte Visual:** Genera un informe ejecutivo con guías de remediación.

---

## 📊 Reportes y Soluciones

Al finalizar, abre:
📁 `reports/security-audit-report.html`

**Este reporte no solo muestra errores, sino que incluye:**
*   **Determinación Ejecutiva:** Un resumen para gerencia sobre el riesgo (Ej: RECHAZO INMEDIATO).
*   **Guía de Fix:** Código real en **Java/Kotlin** para que los desarrolladores arreglen las fallas halladas.

---

### 💡 Nota de Ingeniería
Este MCP está optimizado para **Node.js v24** y **Android 15**. El uso de la arquitectura Standalone garantiza que no existan conflictos de cargadores de módulos en Windows.
