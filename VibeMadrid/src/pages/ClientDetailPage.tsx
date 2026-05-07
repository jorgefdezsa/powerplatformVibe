import { useParams, useNavigate } from 'react-router-dom';
import {
  Text,
  Button,
  Skeleton,
  SkeletonItem,
  Divider,
  makeStyles,
  tokens,
} from '@fluentui/react-components';
import { ArrowLeftRegular, MailRegular, PhoneRegular } from '@fluentui/react-icons';
import { useClient } from '@/hooks/useClients';
import ProjectListPanel from '@/components/ProjectListPanel';
import { formatDate } from '@/utils/formatDate';

const useStyles = makeStyles({
  page: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalL,
  },
  backButton: {
    alignSelf: 'flex-start',
  },
  clientCard: {
    backgroundColor: tokens.colorNeutralBackground2,
    borderRadius: tokens.borderRadiusMedium,
    padding: tokens.spacingVerticalL,
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalS,
  },
  clientMeta: {
    display: 'flex',
    gap: tokens.spacingHorizontalL,
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  metaItem: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalXS,
    color: tokens.colorNeutralForeground2,
  },
  errorState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: tokens.spacingVerticalM,
    padding: `${tokens.spacingVerticalXXL} 0`,
    color: tokens.colorStatusDangerForeground1,
  },
});

const ClientDetailPage = () => {
  const { clientId } = useParams<{ clientId: string }>();
  const navigate = useNavigate();
  const styles = useStyles();
  const { client, loading, error } = useClient(clientId);

  return (
    <div className={styles.page}>
      <Button
        appearance="subtle"
        icon={<ArrowLeftRegular />}
        className={styles.backButton}
        onClick={() => navigate('/clients')}
      >
        Back to Clients
      </Button>

      {loading && (
        <Skeleton>
          <div style={{ display: 'flex', flexDirection: 'column', gap: tokens.spacingVerticalS }}>
            <SkeletonItem style={{ width: '260px', height: '28px' }} />
            <SkeletonItem style={{ width: '200px', height: '18px' }} />
          </div>
        </Skeleton>
      )}

      {error && (
        <div className={styles.errorState}>
          <Text>{error}</Text>
          <Button onClick={() => navigate('/clients')}>Go back</Button>
        </div>
      )}

      {!loading && client && (
        <div className={styles.clientCard}>
          <Text as="h2" size={700} weight="semibold">{client.name}</Text>
          <div className={styles.clientMeta}>
            <span className={styles.metaItem}>
              <MailRegular />
              <Text size={300}>{client.contactEmail}</Text>
            </span>
            {client.phone && (
              <span className={styles.metaItem}>
                <PhoneRegular />
                <Text size={300}>{client.phone}</Text>
              </span>
            )}
            <Text size={300} style={{ color: tokens.colorNeutralForeground3 }}>
              Client since {formatDate(client.createdDate)}
            </Text>
          </div>
        </div>
      )}

      {!loading && client && (
        <>
          <Divider />
          <ProjectListPanel clientId={clientId!} />
        </>
      )}
    </div>
  );
};

export default ClientDetailPage;
