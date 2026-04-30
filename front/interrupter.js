const interrupterSocket = io('http://localhost:3002');

interrupterSocket.on('connect', () => {
  document
    .getElementById('interrupterServerConnection')
    .classList.remove('serverConnectionRedIndicator');
  document
    .getElementById('interrupterServerConnection')
    .classList.add('serverConnectionGreenIndicator');
});

interrupterSocket.on('disconnect', () => {
  document
    .getElementById('interrupterServerConnection')
    .classList.remove('serverConnectionGreenIndicator');
  document
    .getElementById('interrupterServerConnection')
    .classList.add('serverConnectionRedIndicator');
  document
    .getElementById('interrupterReceiverConnection')
    .classList.remove('serverConnectionGreenIndicator');
  document
    .getElementById('interrupterReceiverConnection')
    .classList.add('serverConnectionRedIndicator');
});

interrupterSocket.on('interrupterReceiverStatus', (data) => {
  const el = document.getElementById('interrupterReceiverConnection');

  if (data.connected) {
    el.classList.remove('serverConnectionRedIndicator');
    el.classList.add('serverConnectionGreenIndicator');
  } else {
    el.classList.remove('serverConnectionGreenIndicator');
    el.classList.add('serverConnectionRedIndicator');
  }
});

interrupterSocket.on('interrupterReceivedData', (packet) => {
  document.getElementById('messageInput2').value = packet.message;
  document.getElementById('signature').value = packet.signature;
  document.getElementById('key').value = packet.publicKey;
});

function sendMessage() {
  const message = document.getElementById('message').value;
  interrupterSocket.emit('send-message', {
    message: message,
  });
}

function forwardToReceiver() {
  interrupterSocket.emit('forward-to-receiver', {
    message: document.getElementById('messageInput2').value,
    signature: document.getElementById('signature').value,
    publicKey: document.getElementById('key').value,
  });
}

document.getElementById('interrupterButton').addEventListener('click', forwardToReceiver);
