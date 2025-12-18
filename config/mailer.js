const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

const enviarCorreoPedido = async (emailUsuario, idPedido) => {
    try {
        await transporter.sendMail({
            from: '"Tienda Node" <noreply@tienda.com>',
            to: emailUsuario,
            subject: `Confirmación de Pedido #${idPedido}`,
            html: `<h1>¡Gracias por tu compra!</h1><p>Tu pedido #${idPedido} está siendo procesado.</p>`
        });
    } catch (error) {
        console.error('❌ Error enviando email:', error);
    }
};

module.exports = { enviarCorreoPedido };