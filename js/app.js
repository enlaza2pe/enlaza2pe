const canvas = document.getElementById('mi-qr');

QRCode.toCanvas(canvas, window.location.href, {
    width: 180,
    margin: 2
}, function (error) {
    if (error) console.error(error);
});
