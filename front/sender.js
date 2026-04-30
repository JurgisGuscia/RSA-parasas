const senderSocket = io('http://localhost:3001');

senderSocket.on('connect', () => {
  document
    .getElementById('senderServerConnection')
    .classList.remove('serverConnectionRedIndicator');
  document.getElementById('senderServerConnection').classList.add('serverConnectionGreenIndicator');
});

senderSocket.on('disconnect', () => {
  document
    .getElementById('senderServerConnection')
    .classList.remove('serverConnectionGreenIndicator');
  document.getElementById('senderServerConnection').classList.add('serverConnectionRedIndicator');
  document
    .getElementById('senderInterrupterConnection')
    .classList.remove('serverConnectionGreenIndicator');
  document
    .getElementById('senderInterrupterConnection')
    .classList.add('serverConnectionRedIndicator');
});

senderSocket.on('senderInterrupterStatus', (data) => {
  const el = document.getElementById('senderInterrupterConnection');

  if (data.connected) {
    el.classList.remove('serverConnectionRedIndicator');
    el.classList.add('serverConnectionGreenIndicator');
  } else {
    el.classList.remove('serverConnectionGreenIndicator');
    el.classList.add('serverConnectionRedIndicator');
  }
});

function sendMessage() {
  const message = document.getElementById('messageInput').value;
  senderSocket.emit('send-message', {
    message: message,
  });
}

document.getElementById('senderButton').addEventListener('click', sendMessage);
