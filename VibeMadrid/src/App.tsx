import { Routes, Route, Navigate } from 'react-router-dom';
import { makeStyles, tokens } from '@fluentui/react-components';
import AppShell from '@/components/AppShell';
import ClientListPage from '@/pages/ClientListPage';
import ClientDetailPage from '@/pages/ClientDetailPage';
import ProjectDetailPage from '@/pages/ProjectDetailPage';

const useStyles = makeStyles({
  root: {
    minHeight: '100vh',
    backgroundColor: tokens.colorNeutralBackground2,
  },
});

function App() {
  const styles = useStyles();
  return (
    <div className={styles.root}>
      <AppShell>
        <Routes>
          <Route path="/" element={<Navigate to="/clients" replace />} />
          <Route path="/clients" element={<ClientListPage />} />
          <Route path="/clients/:clientId" element={<ClientDetailPage />} />
          <Route path="/projects/:projectId" element={<ProjectDetailPage />} />
        </Routes>
      </AppShell>
    </div>
  );
}

export default App;
