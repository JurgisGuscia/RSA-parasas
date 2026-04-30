const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const crypto = require('crypto');
const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: '*',
  },
});

io.on('connection', (socket) => {
  console.log('Klientas prisijungė prie gavėjo:', socket.id);

  socket.on('rsa-data', (packet) => {
    console.log('Gavėjas gavo paketą:', packet);

    let isValid = false;
    let error = null;

    try {
      isValid = crypto.verify(
        'sha256',
        Buffer.from(packet.message),
        packet.publicKey,
        Buffer.from(packet.signature, 'base64'),
      );
    } catch (err) {
      isValid = false;
      error = 'Netinkamas viešojo rakto arba parašo formatas';
    }

    console.log('Parašas galioja:', isValid);

    io.emit('receiverVerificationResult', {
      valid: isValid,
      error,
      message: packet.message,
      signature: packet.signature,
      publicKey: packet.publicKey,
    });
  });

  socket.on('disconnect', () => {
    console.log('Klientas atsijungė nuo gavėjo:', socket.id);
  });
});

server.listen(3003, () => {
  console.log('Gavejas veikia');
});
