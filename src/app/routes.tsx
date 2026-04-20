import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import WorkflowsPage from './workflows/WorkflowsPage';
import SimulationsPage from './simulations/SimulationsPage';
import ConstantsPage from './constants/ConstantsPage';
import ExperimentsPage from './experiments/ExperimentsPage';
import DataPage from './data/DataPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppShell />,
    children: [
      { index: true, element: <Navigate to="/workflows" replace /> },
      { path: 'workflows', element: <WorkflowsPage /> },
      { path: 'workflows/:workflowId', element: <WorkflowsPage /> },
      { path: 'simulations', element: <SimulationsPage /> },
      { path: 'constants', element: <ConstantsPage /> },
      { path: 'experiments', element: <ExperimentsPage /> },
      { path: 'data', element: <DataPage /> },
    ],
  },
]);
