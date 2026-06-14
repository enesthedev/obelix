import type { PropsWithChildren } from 'react';
import { PageHeader } from '@/components/page-header';
import { PageTransition } from '@/components/page-transition';
import { useTranslation } from '@/lib/i18n';
import { useNavigation } from '@/navigation';

export default function SettingsLayout({ children }: PropsWithChildren) {
    const navigation = useNavigation();
    const { t } = useTranslation();

    return (
        <>
            <PageHeader
                title={t('Settings')}
                description={t('Manage your profile and account settings')}
                tabs={navigation.settings}
            />
            <div className="px-4 py-8 md:px-8">
                <PageTransition>
                    <section className="max-w-xl space-y-12">
                        {children}
                    </section>
                </PageTransition>
            </div>
        </>
    );
}
