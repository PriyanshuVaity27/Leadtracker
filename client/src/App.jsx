// client/src/App.jsx

import React from 'react';
import AppRouter from './routes/index.jsx';

/**
 * The root component of the application. 
 * Its sole responsibility is to render the main router, 
 * as all providers (Auth, React Query, Router) are wrapped in main.jsx.
 */
function App() {
  return (
    <AppRouter />
  );
}

export default App; // <-- Only one default export allowed per file!