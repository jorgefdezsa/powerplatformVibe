import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  makeStyles,
  tokens,
  Text,
  Button,
} from '@fluentui/react-components';
import { AppsList24Regular } from '@fluentui/react-icons';

const useStyles = makeStyles({
  shell: {
    display: 'flex',
    flexDirection: 'column',
    minHeight: '100vh',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalM,
    padding: `${tokens.spacingVerticalS} ${tokens.spacingHorizontalXL}`,
    backgroundColor: tokens.colorBrandBackground,
    color: tokens.colorNeutralForegroundOnBrand,
    boxShadow: tokens.shadow4,
  },
  title: {
    color: tokens.colorNeutralForegroundOnBrand,
    fontWeight: tokens.fontWeightSemibold,
    fontSize: tokens.fontSizeBase500,
    cursor: 'pointer',
  },
  content: {
    flex: 1,
    padding: `${tokens.spacingVerticalXL} ${tokens.spacingHorizontalXL}`,
    maxWidth: '1400px',
    width: '100%',
    marginLeft: 'auto',
    marginRight: 'auto',
    boxSizing: 'border-box',
    '@media (max-width: 640px)': {
      padding: `${tokens.spacingVerticalM} ${tokens.spacingHorizontalM}`,
    },
  },
});

interface AppShellProps {
  children: React.ReactNode;
}

const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const styles = useStyles();
  const navigate = useNavigate();
  const location = useLocation();

  const handleHomeClick = () => {
    navigate('/clients');
  };

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <Button
          appearance="transparent"
          icon={<AppsList24Regular />}
          onClick={handleHomeClick}
          style={{ color: 'inherit' }}
          aria-label="Go to clients"
        />
        <Text
          className={styles.title}
          as="h1"
          onClick={handleHomeClick}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && handleHomeClick()}
        >
          VibeMadrid
        </Text>
        <Text
          style={{ color: tokens.colorNeutralForegroundOnBrand, opacity: 0.8, fontSize: tokens.fontSizeBase200 }}
        >
          {location.pathname}
        </Text>
      </header>
      <main className={styles.content}>{children}</main>
    </div>
  );
};

export default AppShell;
