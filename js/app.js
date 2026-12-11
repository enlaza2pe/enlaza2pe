document.addEventListener('DOMContentLoaded', () => {
	const btnAbrir = document.getElementById('btn-abrir-qr');
	const btnCerrar = document.getElementById('btn-cerrar-qr');
	const btnDescargar = document.getElementById('btn-descargar-qr');
	const modal = document.getElementById('modal-qr');
	const canvas = document.getElementById('canvas-qr-footer');

	if (!btnAbrir || !modal) return;

	// Abrir modal y generar QR
	btnAbrir.addEventListener('click', () => {
		modal.style.display = 'flex';

		QRCode.toCanvas(canvas, window.location.href, {
			width: 200,
			margin: 2
		}, (error) => {
			if (error) console.error('Error generando QR:', error);
		});
	});

	// Cerrar con la X o tocando fuera de la caja
	btnCerrar.addEventListener('click', () => modal.style.display = 'none');
	modal.addEventListener('click', (e) => {
		if (e.target === modal) modal.style.display = 'none';
	});

	// Descargar imagen PNG
	btnDescargar.addEventListener('click', () => {
		const link = document.createElement('a');
		link.download = 'qr-enlaza2.png';
		link.href = canvas.toDataURL('image/png');
		link.click();
	});
});
