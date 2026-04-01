// Mock socket implementation
const socket = {
  connect: () => console.log('Socket connected'),
  disconnect: () => console.log('Socket disconnected'),
  emit: (event, data) => console.log(`Socket emit: ${event}`, data),
  on: (event, callback) => console.log(`Socket listening: ${event}`),
  off: (event) => console.log(`Socket stopped listening: ${event}`)
};

export default socket;