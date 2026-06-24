const http = require('http');

const PORT = 5340;

const server = http.createServer((req, res) => {
  // Determine target service based on path
  let targetHost, targetPort;
  if (req.url.startsWith('/api')) {
    targetHost = 'localhost';
    targetPort = 5000;
  } else if (req.url.startsWith('/admin')) {
    targetHost = 'localhost';
    targetPort = 3001;
  } else {
    targetHost = 'localhost';
    targetPort = 3000;
  }

  // Set proxy request options
  const options = {
    host: targetHost,
    port: targetPort,
    path: req.url,
    method: req.method,
    headers: req.headers
  };

  const proxyReq = http.request(options, (proxyRes) => {
    res.writeHead(proxyRes.statusCode, proxyRes.headers);
    proxyRes.pipe(res, { end: true });
  });

  proxyReq.on('error', (err) => {
    console.error(`[Proxy Error] failed routing ${req.url} to ${targetHost}:${targetPort}:`, err.message);
    res.writeHead(502, { 'Content-Type': 'text/plain' });
    res.end(`Bad Gateway: ${err.message}`);
  });

  req.pipe(proxyReq, { end: true });
});

// Setup simple WebSocket upgrade forwarding for Vite/Next.js hot reload
server.on('upgrade', (req, socket, head) => {
  socket.on('error', (err) => {
    console.error('[WS Client Socket Error before upgrade]:', err.message);
  });

  let targetPort = 3000; // default to Next.js
  if (req.url.startsWith('/admin') || req.url.startsWith('/vite-hmr')) {
    targetPort = 3001;
  }

  const options = {
    port: targetPort,
    host: 'localhost',
    headers: req.headers,
    method: req.method,
    path: req.url
  };

  const proxyReq = http.request(options);
  proxyReq.on('upgrade', (proxyRes, proxySocket, proxyHead) => {
    socket.on('error', (err) => {
      console.error('[WS Client Socket Error during piping]:', err.message);
    });
    proxySocket.on('error', (err) => {
      console.error('[WS Proxy Socket Error during piping]:', err.message);
    });

    try {
      socket.write('HTTP/1.1 101 Switching Protocols\r\n' +
                   Object.keys(proxyRes.headers).map(h => `${h}: ${proxyRes.headers[h]}`).join('\r\n') +
                   '\r\n\r\n');

      proxySocket.pipe(socket);
      socket.pipe(proxySocket);
    } catch (writeErr) {
      console.error('[WS Write Error]:', writeErr.message);
      socket.end();
      proxySocket.end();
    }
  });

  proxyReq.on('error', (err) => {
    console.error('[Proxy WS Request Error]:', err.message);
    socket.end();
  });

  proxyReq.end();
});

server.listen(PORT, () => {
  console.log(`=======================================================`);
  console.log(`CMS Store GateWay proxy running on http://localhost:${PORT}`);
  console.log(`- Storefront: http://localhost:${PORT}/`);
  console.log(`- Admin Panel: http://localhost:${PORT}/admin`);
  console.log(`- Backend API: http://localhost:${PORT}/api`);
  console.log(`=======================================================`);
});
