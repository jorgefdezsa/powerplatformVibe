import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  DataGrid,
  DataGridHeader,
  DataGridHeaderCell,
  DataGridBody,
  DataGridRow,
  DataGridCell,
  TableColumnDefinition,
  createTableColumn,
  Button,
  Text,
  Skeleton,
  SkeletonItem,
  Badge,
  Tooltip,
  Card,
  makeStyles,
  tokens,
} from '@fluentui/react-components';
import {
  AddRegular,
  EditRegular,
  DeleteRegular,
  FolderOpenRegular,
  DocumentRegular,
} from '@fluentui/react-icons';
import { useProjects } from '@/hooks/useProjects';
import { Project, ProjectCreateInput, ProjectUpdateInput } from '@/types';
import ProjectFormDialog from '@/components/ProjectFormDialog';
import ConfirmDeleteDialog from '@/components/ConfirmDeleteDialog';
import { formatDate } from '@/utils/formatDate';

const STATUS_COLORS: Record<string, 'success' | 'warning' | 'informative'> = {
  'Active': 'success',
  'On Hold': 'warning',
  'Completed': 'informative',
};

const useStyles = makeStyles({
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: tokens.spacingVerticalL,
    flexWrap: 'wrap',
    gap: tokens.spacingHorizontalM,
  },
  titleRow: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalS,
  },
  actions: {
    display: 'flex',
    gap: tokens.spacingHorizontalXS,
  },
  emptyState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: tokens.spacingVerticalM,
    padding: `${tokens.spacingVerticalXXL} 0`,
    color: tokens.colorNeutralForeground3,
  },
  skeletonRow: {
    display: 'flex',
    gap: tokens.spacingHorizontalM,
    marginBottom: tokens.spacingVerticalS,
    alignItems: 'center',
  },
  tableWrapper: {
    '@media (max-width: 640px)': {
      display: 'none',
    },
  },
  cardsWrapper: {
    display: 'none',
    '@media (max-width: 640px)': {
      display: 'block',
    },
  },
  cardGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr',
    gap: tokens.spacingVerticalM,
  },
  card: {
    padding: tokens.spacingVerticalM,
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: tokens.spacingVerticalS,
  },
  cardBody: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalXS,
  },
  cardActions: {
    display: 'flex',
    gap: tokens.spacingHorizontalXS,
    marginTop: tokens.spacingVerticalS,
  },
});

interface Props {
  clientId: string;
}

const ProjectListPanel = ({ clientId }: Props) => {
  const styles = useStyles();
  const navigate = useNavigate();
  const { data, loading, error, createProject, updateProject, deleteProject } =
    useProjects(clientId, { page: 1, pageSize: 50 });

  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Project | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);

  const columns = useMemo<TableColumnDefinition<Project>[]>(() => [
    createTableColumn<Project>({
      columnId: 'name',
      renderHeaderCell: () => 'Name',
      renderCell: (item) => (
        <Button appearance="transparent" onClick={() => navigate(`/projects/${item.projectId}`)}>
          {item.name}
        </Button>
      ),
    }),
    createTableColumn<Project>({
      columnId: 'status',
      renderHeaderCell: () => 'Status',
      renderCell: (item) => (
        <Badge appearance="filled" color={STATUS_COLORS[item.status] ?? 'informative'}>
          {item.status}
        </Badge>
      ),
    }),
    createTableColumn<Project>({
      columnId: 'startDate',
      renderHeaderCell: () => 'Start',
      renderCell: (item) => <Text>{formatDate(item.startDate)}</Text>,
    }),
    createTableColumn<Project>({
      columnId: 'endDate',
      renderHeaderCell: () => 'End',
      renderCell: (item) => <Text>{formatDate(item.endDate)}</Text>,
    }),
    createTableColumn<Project>({
      columnId: 'actions',
      renderHeaderCell: () => '',
      renderCell: (item) => (
        <div className={styles.actions}>
          <Tooltip content="Open project" relationship="label">
            <Button appearance="subtle" icon={<FolderOpenRegular />} aria-label="Open project" onClick={() => navigate(`/projects/${item.projectId}`)} />
          </Tooltip>
          <Tooltip content="Edit" relationship="label">
            <Button appearance="subtle" icon={<EditRegular />} aria-label="Edit" onClick={() => { setEditTarget(item); setFormOpen(true); }} />
          </Tooltip>
          <Tooltip content="Delete" relationship="label">
            <Button appearance="subtle" icon={<DeleteRegular />} aria-label="Delete" onClick={() => setDeleteTarget(item)} />
          </Tooltip>
        </div>
      ),
    }),
  ], [navigate]);

  const handleSave = async (input: ProjectCreateInput | ProjectUpdateInput) => {
    if (editTarget) {
      await updateProject(input as ProjectUpdateInput);
    } else {
      await createProject(input as ProjectCreateInput);
    }
  };

  if (error) {
    return (
      <div className={styles.emptyState}>
        <Text style={{ color: tokens.colorStatusDangerForeground1 }}>{error}</Text>
      </div>
    );
  }

  return (
    <>
      <div className={styles.header}>
        <div className={styles.titleRow}>
          <Text as="h3" size={500} weight="semibold">Projects</Text>
          {data && <Badge appearance="filled" color="informative">{data.totalCount}</Badge>}
        </div>
        <Button appearance="primary" icon={<AddRegular />} onClick={() => { setEditTarget(null); setFormOpen(true); }}>
          New Project
        </Button>
      </div>

      {loading && (
        <Skeleton>
          {[...Array(3)].map((_, i) => (
            <div key={i} className={styles.skeletonRow}>
              <SkeletonItem style={{ width: '200px', height: '20px' }} />
              <SkeletonItem style={{ width: '80px', height: '20px' }} />
              <SkeletonItem style={{ width: '100px', height: '20px' }} />
              <SkeletonItem style={{ width: '100px', height: '20px' }} />
            </div>
          ))}
        </Skeleton>
      )}

      {!loading && data?.items.length === 0 && (
        <div className={styles.emptyState}>
          <DocumentRegular fontSize={40} />
          <Text size={400}>No projects yet</Text>
          <Button appearance="primary" icon={<AddRegular />} onClick={() => { setEditTarget(null); setFormOpen(true); }}>
            Add first project
          </Button>
        </div>
      )}

      {!loading && (data?.items.length ?? 0) > 0 && (
        <div className={styles.tableWrapper}>
          <DataGrid
            items={data!.items}
            columns={columns}
            getRowId={(item) => item.projectId}
            focusMode="composite"
            aria-label="Projects table"
          >
            <DataGridHeader>
              <DataGridRow>
                {({ renderHeaderCell }) => <DataGridHeaderCell>{renderHeaderCell()}</DataGridHeaderCell>}
              </DataGridRow>
            </DataGridHeader>
            <DataGridBody<Project>>
              {({ item, rowId }) => (
                <DataGridRow<Project> key={rowId}>
                  {({ renderCell }) => <DataGridCell>{renderCell(item)}</DataGridCell>}
                </DataGridRow>
              )}
            </DataGridBody>
          </DataGrid>
        </div>
      )}

      {!loading && (data?.items.length ?? 0) > 0 && (
        <div className={styles.cardsWrapper}>
          <div className={styles.cardGrid}>
            {data!.items.map((project) => (
              <Card key={project.projectId} className={styles.card}>
                <div className={styles.cardHeader}>
                  <Text weight="semibold" size={400}>{project.name}</Text>
                  <Badge appearance="filled" color={STATUS_COLORS[project.status] ?? 'informative'}>
                    {project.status}
                  </Badge>
                </div>
                <div className={styles.cardBody}>
                  <Text size={300}>{formatDate(project.startDate)} → {formatDate(project.endDate)}</Text>
                  {project.description && <Text size={300} style={{ color: tokens.colorNeutralForeground3 }}>{project.description}</Text>}
                </div>
                <div className={styles.cardActions}>
                  <Button size="small" icon={<FolderOpenRegular />} onClick={() => navigate(`/projects/${project.projectId}`)}>Open</Button>
                  <Button size="small" icon={<EditRegular />} onClick={() => { setEditTarget(project); setFormOpen(true); }}>Edit</Button>
                  <Button size="small" icon={<DeleteRegular />} onClick={() => setDeleteTarget(project)}>Delete</Button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      <ProjectFormDialog
        open={formOpen}
        project={editTarget}
        clientId={clientId}
        onClose={() => { setFormOpen(false); setEditTarget(null); }}
        onSave={handleSave}
      />

      <ConfirmDeleteDialog
        open={!!deleteTarget}
        title="Delete Project"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? This cannot be undone.`}
        onConfirm={() => deleteProject(deleteTarget!.projectId)}
        onClose={() => setDeleteTarget(null)}
      />
    </>
  );
};

export default ProjectListPanel;
