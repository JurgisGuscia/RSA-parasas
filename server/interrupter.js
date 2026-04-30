const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const { io: Client } = require('socket.io-client');
const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: '*',
  },
});
var receiverConnected = false;

// Tarpininkas jungiasi prie gavėjo 3003
const receiverSocket = Client('http://localhost:3003', {
  reconnection: true,
  reconnectionAttempts: Infinity,
  reconnectionDelay: 1000,
});

receiverSocket.on('connect', () => {
  console.log('Tarpininkas prisijungė prie gavėjo');
  receiverConnected = true;
  io.emit('interrupterReceiverStatus', {
    connected: receiverConnected,
  });
});

receiverSocket.on('disconnect', () => {
  console.log('Tarpininkas atsijungė nuo gavėjo');
  receiverConnected = false;
  io.emit('interrupterReceiverStatus', {
    connected: receiverConnected,
  });
});

receiverSocket.on('connect_error', () => {
  console.log('Nepavyko prisijungti prie gavėjo, bandoma dar kartą...');
});

io.on('connection', (socket) => {
  console.log('Klientas prisijungė prie tarpininko:', socket.id);

  socket.emit('interrupterReceiverStatus', {
    connected: receiverConnected,
  });

  socket.on('disconnect', () => {
    console.log('Klientas atsijungė nuo tarpininko:', socket.id);
    socket.emit('interrupterReceiverStatus', {
      connected: receiverConnected,
    });
  });
  socket.on('rsa-data', (packet) => {
    console.log('Tarpininkas gavo paketą:');
    console.log(packet);

    // parodyti frontendui
    io.emit('interrupterReceivedData', packet);

    // kol kas gali iškart persiųsti gavėjui
    // receiverSocket.emit('rsa-data', packet);
  });

  socket.on('forward-to-receiver', (packet) => {
    console.log('Tarpininkas persiunčia gavėjui:', packet);

    receiverSocket.emit('rsa-data', packet);
  });
});

server.listen(3002, () => {
  console.log('Tarpininkas veikia');
});
