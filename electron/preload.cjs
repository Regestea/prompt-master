const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('electronAPI', {
  platform: process.platform,
  readSettings: () => ipcRenderer.invoke('read-settings'),
  writeSettings: (settings) => ipcRenderer.invoke('write-settings', settings),
  sendChatCompletion: (params) => ipcRenderer.invoke('chat-completion', params),
  runAgent: (params) => ipcRenderer.invoke('run-agent', params),
  stopAgent: () => ipcRenderer.invoke('stop-agent'),
  sendTestRequest: (params) => ipcRenderer.invoke('send-test-request', params),
  onAgentProgress: (callback) => {
    const handler = (_event, data) => callback(data)
    ipcRenderer.on('agent-progress', handler)
    return () => ipcRenderer.removeListener('agent-progress', handler)
  },
})
