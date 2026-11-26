import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom';
import './index.scss';
import PanelView from './views/Panel/Panel.view';
import { AlertProvider } from '@moreirapontocom/npmhelpers';
import HomeView from './views/Home/Home.view';
import SnakeGame from './views/Snake/SnakeGame.view';
import TicTacToeView from './views/TicTacToe/TicTacToe.view';
import StickRunnerView from './views/Runner/StickRunner.view';
import QrCodeView from './views/Projects/tools/QrCode.view';
import DocumentsView from './views/Projects/tools/Documents.view';
import PasswordView from './views/Projects/tools/Password.view';

const router = createBrowserRouter([
  {
    path: '/',
    element: <PanelView />,
    children: [
      { path: '', element: <HomeView /> },

      { path: 'projects', element: <Navigate to="/#projects" replace /> },
      { path: 'projects/qrcode', element: <QrCodeView /> },
      { path: 'projects/documents', element: <DocumentsView /> },
      { path: 'projects/password', element: <PasswordView /> },

      { path: 'games', element: <Navigate to="/#games" replace /> },
      { path: 'games/snake', element: <SnakeGame /> },
      { path: 'games/tictactoe', element: <TicTacToeView /> },
      { path: 'games/runner', element: <StickRunnerView /> },
      // Old URL kept working for links shared before the rename.
      { path: 'games/mario-runner', element: <Navigate to="/games/runner" replace /> },

      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
]);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AlertProvider>
      <RouterProvider router={router} />
    </AlertProvider>
  </StrictMode>
);
