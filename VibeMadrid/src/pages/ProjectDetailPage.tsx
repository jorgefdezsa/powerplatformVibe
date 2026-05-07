import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Text,
  Button,
  Skeleton,
  SkeletonItem,
  Badge,
  Divider,
  TabList,
  Tab,
  makeStyles,
  tokens,
} from '@fluentui/react-components';
import { ArrowLeftRegular } from '@fluentui/react-icons';
import { useProject } from '@/hooks/useProjects';
import TaskGridTab from '@/components/TaskGridTab';
import GanttTab from '@/components/GanttTab';
import { formatDate } from '@/utils/formatDate';

const STATUS_COLORS: Record<string, 'success' | 'warning' | 'informative'> = {
  'Active': 'success',
  'On Hold': 'warning',
  'Completed': 'informative',
};

const useStyles = makeStyles({
  page: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalL,
  },
  backButton: {
    alignSelf: 'flex-start',
  },
  projectCard: {
    backgroundColor: tokens.colorNeutralBackground2,
    borderRadius: tokens.borderRadiusMedium,
    padding: tokens.spacingVerticalL,
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalS,
  },
  projectMeta: {
    display: 'flex',
    gap: tokens.spacingHorizontalL,
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  placeholder: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: tokens.spacingVerticalM,
    padding: `${tokens.spacingVerticalXXL} 0`,
    color: tokens.colorNeutralForeground3,
  },
  tabContent: {
    paddingTop: tokens.spacingVerticalL,
  },
});

const ProjectDetailPage = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const styles = useStyles();
  const { project, loading, error } = useProject(projectId);
  const [selectedTab, setSelectedTab] = useState<string>('grid');

  return (
    <div className={styles.page}>
      <Button
        appearance="subtle"
        icon={<ArrowLeftRegular />}
        className={styles.backButton}
        onClick={() => project ? navigate(`/clients/${project.clientId}`) : navigate('/clients')}
      >
        Back to Projects
      </Button>

      {loading && (
        <Skeleton>
          <div style={{ display: 'flex', flexDirection: 'column', gap: tokens.spacingVerticalS }}>
            <SkeletonItem style={{ width: '300px', height: '28px' }} />
            <SkeletonItem style={{ width: '200px', height: '18px' }} />
          </div>
        </Skeleton>
      )}

      {error && (
        <div className={styles.placeholder}>
          <Text style={{ color: tokens.colorStatusDangerForeground1 }}>{error}</Text>
          <Button onClick={() => navigate('/clients')}>Go back</Button>
        </div>
      )}

      {!loading && project && (
        <div className={styles.projectCard}>
          <div style={{ display: 'flex', alignItems: 'center', gap: tokens.spacingHorizontalM }}>
            <Text as="h2" size={700} weight="semibold">{project.name}</Text>
            <Badge appearance="filled" color={STATUS_COLORS[project.status] ?? 'informative'}>
              {project.status}
            </Badge>
          </div>
          <div className={styles.projectMeta}>
            <Text size={300} style={{ color: tokens.colorNeutralForeground2 }}>
              {formatDate(project.startDate)} → {formatDate(project.endDate)}
            </Text>
            {project.description && (
              <Text size={300} style={{ color: tokens.colorNeutralForeground3 }}>{project.description}</Text>
            )}
          </div>
        </div>
      )}

      {!loading && project && (
        <>
          <Divider />
          <TabList
            selectedValue={selectedTab}
            onTabSelect={(_, d) => setSelectedTab(d.value as string)}
          >
            <Tab value="grid">Grid</Tab>
            <Tab value="gantt">Gantt</Tab>
          </TabList>
          <div className={styles.tabContent}>
            {selectedTab === 'grid' && <TaskGridTab projectId={projectId!} />}
            {selectedTab === 'gantt' && <GanttTab projectId={projectId!} />}
          </div>
        </>
      )}
    </div>
  );
};

export default ProjectDetailPage;
