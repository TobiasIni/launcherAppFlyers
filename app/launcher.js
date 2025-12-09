// Función para inicializar los event listeners
function initLauncher() {
    console.log("Inicializando launcher...");
    console.log("launcherAPI disponible:", typeof window.launcherAPI !== 'undefined');
    
    // Verificar que launcherAPI esté disponible
    if (typeof window.launcherAPI === 'undefined') {
        console.log("Esperando launcherAPI...");
        setTimeout(initLauncher, 50);
        return;
    }

    console.log("launcherAPI:", window.launcherAPI);

    // Botón de ruleta
    const btnRuleta = document.getElementById("btn-ruleta");
    if (btnRuleta) {
        console.log("Botón ruleta encontrado");
        btnRuleta.onclick = () => {
            console.log("Click en ruleta");
            if (window.launcherAPI && window.launcherAPI.openWeb) {
                console.log("Llamando a openWeb...");
                window.launcherAPI.openWeb("https://arteplac.emanzano.com");
            } else {
                console.error("launcherAPI.openWeb no está disponible");
            }
        };
    } else {
        console.error("btn-ruleta no encontrado");
    }

    // Botón de Juegos (Candy Crush)
    const btnJuegos = document.getElementById("btn-juegos");
    if (btnJuegos) {
        console.log("Botón Juegos encontrado");
        btnJuegos.onclick = () => {
            console.log("Click en Juegos (Candy Crush)");
            if (window.launcherAPI && window.launcherAPI.launchCandyCrush) {
                console.log("Llamando a launchCandyCrush...");
                window.launcherAPI.launchCandyCrush();
            } else {
                console.error("launcherAPI.launchCandyCrush no está disponible");
            }
        };
    } else {
        console.error("btn-juegos no encontrado");
    }

    // Ocultar overlay cuando estamos en el launcher
    const overlay = document.getElementById("overlay-close");
    if (overlay) {
        overlay.style.display = "none";
    }

    // Botón para cerrar y volver al launcher (overlay)
    const btnClose = document.getElementById("btn-close-app");
    if (btnClose) {
        btnClose.onclick = () => {
            if (window.launcherAPI && window.launcherAPI.closeApp) {
                window.launcherAPI.closeApp();
            }
        };
    }

    // Botón para cerrar aplicación (cruz roja superior izquierda)
    const btnCloseTop = document.getElementById("btn-close-app-top");
    const modalConfirmClose = document.getElementById("modal-confirm-close");
    const btnConfirmClose = document.getElementById("btn-confirm-close");
    const btnCancelClose = document.getElementById("btn-cancel-close");
    
    if (btnCloseTop) {
        console.log("Botón cerrar superior encontrado");
        
        // Mostrar modal de confirmación
        btnCloseTop.onclick = () => {
            console.log("Click en cerrar aplicación - mostrando modal");
            if (modalConfirmClose) {
                modalConfirmClose.classList.add('show');
            }
        };
        
        // Confirmar cierre
        if (btnConfirmClose) {
            btnConfirmClose.onclick = () => {
                console.log("Confirmado cerrar aplicación");
                if (modalConfirmClose) {
                    modalConfirmClose.classList.remove('show');
                }
                
                if (window.launcherAPI && window.launcherAPI.exitApp) {
                    console.log("Llamando a exitApp...");
                    window.launcherAPI.exitApp();
                } else if (window.launcherAPI && window.launcherAPI.closeApp) {
                    console.log("exitApp no disponible, usando closeApp...");
                    window.launcherAPI.closeApp();
                } else {
                    console.error("launcherAPI.exitApp no está disponible");
                }
            };
        }
        
        // Cancelar cierre
        if (btnCancelClose) {
            btnCancelClose.onclick = () => {
                console.log("Cancelado cerrar aplicación");
                if (modalConfirmClose) {
                    modalConfirmClose.classList.remove('show');
                }
            };
        }
        
        // Cerrar modal al hacer click fuera de él
        if (modalConfirmClose) {
            modalConfirmClose.onclick = (e) => {
                if (e.target === modalConfirmClose) {
                    console.log("Click fuera del modal - cerrando");
                    modalConfirmClose.classList.remove('show');
                }
            };
        }
    }
    
    console.log("Launcher inicializado correctamente");
}

// Esperar a que el DOM esté listo
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLauncher);
} else {
    // DOM ya está cargado
    initLauncher();
}
