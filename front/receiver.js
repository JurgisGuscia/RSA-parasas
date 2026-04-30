const receiverSocket = io('http://localhost:3003');

receiverSocket.on('connect', () => {
  document
    .getElementById('receiverServerConnection')
    .classList.remove('serverConnectionRedIndicator');
  document
    .getElementById('receiverServerConnection')
    .classList.add('serverConnectionGreenIndicator');
});

receiverSocket.on('disconnect', () => {
  document
    .getElementById('receiverServerConnection')
    .classList.remove('serverConnectionGreenIndicator');
  document.getElementById('receiverServerConnection').classList.add('serverConnectionRedIndicator');
});

receiverSocket.on('receiverVerificationResult', (data) => {
  const dataValid = data.valid ? 'Informacija nebuvo pakeista' : 'Informacija buvo pakeista';
  document.getElementById('messageOuput').value = data.message;
  document.getElementById('signatureVerified').innerText = dataValid;
});

function sendMessage() {
  const message = document.getElementById('message').value;
  receiverSocket.emit('send-message', {
    message: message,
  });
}
