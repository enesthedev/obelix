import type { ReactNode } from 'react';
import { PageHeader } from '@/components/page-header';
import { useLocalizedRoute, useTranslation } from '@/lib/i18n';
import rolesIndex from '@/routes/roles/index/index';
import usersIndex from '@/routes/users/index/index';

/** The Users and Roles pages share one header: the page title with Users | Roles tabs. */
export function UsersHeader({ actions }: { actions: ReactNode }) {
    const { t } = useTranslation();
    const usersRoute = useLocalizedRoute(usersIndex);
    const rolesRoute = useLocalizedRoute(rolesIndex);

    return (
        <PageHeader
            title={t('Users')}
            tabs={[
                { title: 'Users', href: usersRoute() },
                { title: 'Roles', href: rolesRoute() },
            ]}
            actions={actions}
        />
    );
}
