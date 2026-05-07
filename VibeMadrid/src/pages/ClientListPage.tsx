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
  makeStyles,
  tokens,
  Badge,
  Tooltip,
  Card,
} from '@fluentui/react-components';
import {
  AddRegular,
  EditRegular,
  DeleteRegular,
  PeopleRegular,
} from '@fluentui/react-icons';
import { useClients } from '@/hooks/useClients';
import { Client, ClientCreateInput, ClientUpdateInput } from '@/types';
import ClientFormDialog from '@/components/ClientFormDialog';
import ConfirmDeleteDialog from '@/components/ConfirmDeleteDialog';
import { formatDate } from '@/utils/formatDate';

const PAGE_SIZE = 20;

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
  emptyState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: tokens.spacingVerticalM,
    padding: `${tokens.spacingVerticalXXL} 0`,
    color: tokens.colorNeutralForeground3,
  },
  actions: {
    display: 'flex',
    gap: tokens.spacingHorizontalXS,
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
  skeletonRow: {
    display: 'flex',
    gap: tokens.spacingHorizontalM,
    marginBottom: tokens.spacingVerticalS,
    alignItems: 'center',
  },
});

const ClientListPage = () => {
  const styles = useStyles();
  const navigate = useNavigate();
  const [page] = useState(1);
  const { data, loading, error, createClient, updateClient, deleteClient } = useClients({ page, pageSize: PAGE_SIZE });

  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Client | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Client | null>(null);

  const columns = useMemo<TableColumnDefinition<Client>[]>(() => [
    createTableColumn<Client>({
      columnId: 'name',
      renderHeaderCell: () => 'Name',
      renderCell: (item) => (
        <Button appearance="transparent" onClick={() => navigate(`/clients/${item.clientId}`)}>
          {item.name}
        </Button>
      ),
    }),
    createTableColumn<Client>({
      columnId: 'contactEmail',
      renderHeaderCell: () => 'Email',
      renderCell: (item) => <Text>{item.contactEmail}</Text>,
    }),
    createTableColumn<Client>({
      columnId: 'phone',
      renderHeaderCell: () => 'Phone',
      renderCell: (item) => <Text>{item.phone}</Text>,
    }),
    createTableColumn<Client>({
      columnId: 'createdDate',
      renderHeaderCell: () => 'Created',
      renderCell: (item) => <Text>{formatDate(item.createdDate)}</Text>,
    }),
    createTableColumn<Client>({
      columnId: 'actions',
      renderHeaderCell: () => '',
      renderCell: (item) => (
        <div className={styles.actions}>
          <Tooltip content="Edit" relationship="label">
            <Button appearance="subtle" icon={<EditRegular />} aria-label="Edit" onClick={() => { setEditTarget(item); setFormOpen(true); }} />
          </Tooltip>
          <Tooltip content="Delete" relationship="label">
            <Button appearance="subtle" icon={<DeleteRegular />} aria-label="Delete" onClick={() => setDeleteTarget(item)} />
          </Tooltip>
          <Tooltip content="View projects" relationship="label">
            <Button appearance="subtle" icon={<PeopleRegular />} aria-label="View projects" onClick={() => navigate(`/clients/${item.clientId}`)} />
          </Tooltip>
        </div>
      ),
    }),
  ], [navigate]);

  const handleSave = async (input: ClientCreateInput | ClientUpdateInput) => {
    if (editTarget) {
      await updateClient(input as ClientUpdateInput);
    } else {
      await createClient(input as ClientCreateInput);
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
          <Text as="h2" size={600} weight="semibold">Clients</Text>
          {data && <Badge appearance="filled" color="informative">{data.totalCount}</Badge>}
        </div>
        <Button appearance="primary" icon={<AddRegular />} onClick={() => { setEditTarget(null); setFormOpen(true); }}>
          New Client
        </Button>
      </div>

      {loading && (
        <Skeleton>
          {[...Array(5)].map((_, i) => (
            <div key={i} className={styles.skeletonRow}>
              <SkeletonItem style={{ width: '180px', height: '20px' }} />
              <SkeletonItem style={{ width: '220px', height: '20px' }} />
              <SkeletonItem style={{ width: '140px', height: '20px' }} />
              <SkeletonItem style={{ width: '100px', height: '20px' }} />
            </div>
          ))}
        </Skeleton>
      )}

      {!loading && data?.items.length === 0 && (
        <div className={styles.emptyState}>
          <PeopleRegular fontSize={48} />
          <Text size={400}>No clients yet</Text>
          <Button appearance="primary" icon={<AddRegular />} onClick={() => { setEditTarget(null); setFormOpen(true); }}>
            Add your first client
          </Button>
        </div>
      )}

      {!loading && (data?.items.length ?? 0) > 0 && (
        <div className={styles.tableWrapper}>
          <DataGrid
            items={data!.items}
            columns={columns}
            getRowId={(item) => item.clientId}
            focusMode="composite"
            aria-label="Clients table"
          >
            <DataGridHeader>
              <DataGridRow>
                {({ renderHeaderCell }) => <DataGridHeaderCell>{renderHeaderCell()}</DataGridHeaderCell>}
              </DataGridRow>
            </DataGridHeader>
            <DataGridBody<Client>>
              {({ item, rowId }) => (
                <DataGridRow<Client> key={rowId}>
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
            {data!.items.map((client) => (
              <Card key={client.clientId} className={styles.card}>
                <div className={styles.cardHeader}>
                  <Text weight="semibold" size={400}>{client.name}</Text>
                </div>
                <div className={styles.cardBody}>
                  <Text size={300}>{client.contactEmail}</Text>
                  <Text size={300}>{client.phone}</Text>
                  <Text size={200} style={{ color: tokens.colorNeutralForeground3 }}>
                    Created {formatDate(client.createdDate)}
                  </Text>
                </div>
                <div className={styles.cardActions}>
                  <Button size="small" icon={<EditRegular />} onClick={() => { setEditTarget(client); setFormOpen(true); }}>Edit</Button>
                  <Button size="small" icon={<DeleteRegular />} onClick={() => setDeleteTarget(client)}>Delete</Button>
                  <Button size="small" icon={<PeopleRegular />} onClick={() => navigate(`/clients/${client.clientId}`)}>Projects</Button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      <ClientFormDialog
        open={formOpen}
        client={editTarget}
        onClose={() => { setFormOpen(false); setEditTarget(null); }}
        onSave={handleSave}
      />

      <ConfirmDeleteDialog
        open={!!deleteTarget}
        title="Delete Client"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? This cannot be undone.`}
        onConfirm={() => deleteClient(deleteTarget!.clientId)}
        onClose={() => setDeleteTarget(null)}
      />
    </>
  );
};

export default ClientListPage;
