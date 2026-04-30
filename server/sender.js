const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const { io: Client } = require('socket.io-client');
const crypto = require('crypto');
const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: '*',
  },
});

var senderConnected = false;

// Sender jungiasi prie tarpininko 3002
const interrupterSocket = Client('http://localhost:3002', {
  reconnection: true,
  reconnectionAttempts: Infinity,
  reconnectionDelay: 1000,
});

interrupterSocket.on('connect', () => {
  senderConnected = true;
  io.emit('senderInterrupterStatus', {
    connected: senderConnected,
  });
});

interrupterSocket.on('disconnect', () => {
  senderConnected = false;
  io.emit('senderInterrupterStatus', {
    connected: senderConnected,
  });
});

interrupterSocket.on('connect_error', () => {
  console.log('nepavyko prisijungti, bandoma dar kartą...');
});

io.on('connection', (socket) => {
  console.log('Klientas prisijungė:', socket.id);
  socket.emit('senderInterrupterStatus', {
    connected: senderConnected,
  });
  socket.on('disconnect', () => {
    console.log('Klientas atsijungė:', socket.id);
    socket.emit('senderInterrupterStatus', {
      connected: senderConnected,
    });
  });
  socket.on('send-message', (data) => {
    console.log('Gauta žinutė:', data.message);

    const message = data.message;

    const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', {
      modulusLength: 2048,
    });

    const signature = crypto.sign('sha256', Buffer.from(message), privateKey).toString('base64');

    const publicKeyPem = publicKey.export({
      type: 'spki',
      format: 'pem',
    });

    const packet = {
      message,
      signature,
      publicKey: publicKeyPem,
    };

    // siųsti tarpininkui
    interrupterSocket.emit('rsa-data', packet);
  });
});

server.listen(3001, () => {
  console.log('Siuntejas veikia');
});
