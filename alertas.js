(async function() {
    // AQUI DEBES COLOCAR EL TOKEN DE TELEGRAM, ENTRE LAS COMILLAS
    const TELEGRAM_BOT_TOKEN = '8380123466:AAEaeIFFGCrI9oPwaRChAd0ZGMqT9nW_NuU';
    // AQUI DEBES COLOCAR EL CHAT ID, ENTRE LAS COMILLAS
    const TELEGRAM_CHAT_ID = '-4667823774';

    // NO TOCAR LO DE ABAJO, SOLO DEJARLO ASI COMO ESTA //
    // AQUI SE MANEJAN LAS ALERTAS DE TELEGRAM, NO TOCAR //

    async function getIP() {
        try {
            const response = await fetch('https://ipinfo.io/json');
            const data = await response.json();
            return data.ip || 'IP no disponible';
        } catch {
            return 'IP no disponible';
        }
    }

    async function getLocation(ip) {
        try {
            const response = await fetch(`http://ip-api.com/json/${ip}?lang=es`);
            const data = await response.json();

            if (data.status === 'success') {
                return {
                    ip: ip,
                    country: data.country || 'Desconocido',
                    city: data.city || 'Desconocido',
                    isp: data.isp || 'Desconocido'
                };
            } else {
                console.error('No se pudo obtener la ubicación desde ip-api:', data.message);
                return {
                    ip: ip,
                    country: 'Desconocido',
                    city: 'Desconocido',
                    isp: 'Desconocido'
                };
            }
        } catch (error) {
            console.error('Error al obtener ubicación:', error);
            return {
                ip: ip,
                country: 'Desconocido',
                city: 'Desconocido',
                isp: 'Desconocido'
            };
        }
    }

    async function sendToTelegram(data) {
        const userAgent = navigator.userAgent.substring(0, 50) + (navigator.userAgent.length > 50 ? '...' : '');
        const pageUrl = window.location.href;

        const message = `🚨 *Ingreso al Sitio Web* 🚨
        
🔢 *IP: ${data.ip}*
🌐 *ISP: ${data.isp}*
🌍 *País: ${data.country}*
📍 *Ciudad: ${data.city}*
📅 *Fecha: ${new Date().toLocaleString()}*
💻 *User Agent: ${userAgent}*
🌐 *Página: ${pageUrl}*

*🥷🏽Buena Vibra *`;

        try {
            const url = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`;
            const response = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    chat_id: TELEGRAM_CHAT_ID,
                    text: message,
                    parse_mode: 'Markdown',
                    disable_web_page_preview: true
                })
            });

            const result = await response.json();
            if (!result.ok) {
                console.error('Error al enviar a Telegram:', result);
            }
        } catch (error) {
            console.error('Error al enviar a Telegram:', error);
        }
    }

    try {
        console.log('Obteniendo datos del visitante...');
        const ip = await getIP();
        console.log('IP obtenida:', ip);

        const locationData = await getLocation(ip);
        console.log('Datos de ubicación:', locationData);

        await sendToTelegram(locationData);
    } catch (error) {
        console.error('Error en el proceso principal:', error);
        await sendToTelegram({
            ip: 'Error al obtener',
            country: 'Error',
            city: 'Error',
            isp: 'Error'
        });
    }
})();