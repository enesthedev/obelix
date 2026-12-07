import type { PropsWithChildren } from 'react';
import { PageHeader } from '@/components/page-header';
import { PageTransition } from '@/components/page-transition';
import { useNavigation } from '@/navigation';

export default function SettingsLayout({ children }: PropsWithChildren) {
    const navigation = useNavigation();

    return (
        <>
            <PageHeader
                title="Settings"
                description="Manage your profile and account settings"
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
