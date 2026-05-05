import { Form, Head, Link } from '@inertiajs/react';
import IntegrationsController from '@/actions/App/Http/Controllers/IntegrationsController';
import Heading from '@/components/heading';
import { PageHeader } from '@/components/page-header';
import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import editIntegrations from '@/routes/integrations/edit';

type Props = {
    analytics: {
        propertyId: string | null;
        clientEmail: string | null;
        hasPrivateKey: boolean;
        configured: boolean;
    };
};

export default function Integrations({ analytics }: Props) {
    const { t } = useTranslation();

    return (
        <>
            <Head title={t('Integrations')} />
            <PageHeader
                title={t('Integrations')}
                description={t('Connect the services your app reads from')}
            />

            <div className="max-w-xl space-y-6 px-4 py-8 md:px-8">
                <div className="flex items-start justify-between gap-4">
                    <Heading
                        variant="small"
                        title="Google Analytics"
                        description={t(
                            'Shows visitor figures on the dashboard and the Analytics page.',
                        )}
                    />
                    <Badge
                        variant="outline"
                        className={cn(
                            'shrink-0 rounded-full',
                            analytics.configured &&
                                'border-brand/30 bg-brand-soft text-brand',
                        )}
                    >
                        {analytics.configured
                            ? t('Connected')
                            : t('Not connected')}
                    </Badge>
                </div>

                <Form
                    {...IntegrationsController.update.form()}
                    options={{ preserveScroll: true }}
                    resetOnSuccess={['private_key']}
                    className="space-y-6"
                >
                    {({ processing, errors }) => (
                        <>
                            <div className="grid gap-2">
                                <Label htmlFor="property_id">
                                    {t('Property ID')}
                                </Label>
                                <Input
                                    id="property_id"
                                    name="property_id"
                                    inputMode="numeric"
                                    defaultValue={analytics.propertyId ?? ''}
                                    placeholder="123456789"
                                    required
                                />
                                <InputError message={errors.property_id} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="client_email">
                                    {t('Service account email')}
                                </Label>
                                <Input
                                    id="client_email"
                                    name="client_email"
                                    type="email"
                                    defaultValue={analytics.clientEmail ?? ''}
                                    placeholder="name@project.iam.gserviceaccount.com"
                                    required
                                />
                                <InputError message={errors.client_email} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="private_key">
                                    {t('Private key')}
                                </Label>
                                <Textarea
                                    id="private_key"
                                    name="private_key"
                                    rows={4}
                                    autoComplete="off"
                                    spellCheck={false}
                                    className="font-mono text-xs"
                                    required={!analytics.hasPrivateKey}
                                    placeholder={
                                        analytics.hasPrivateKey
                                            ? t(
                                                  'Saved. Paste a new key to replace it.',
                                              )
                                            : '-----BEGIN PRIVATE KEY-----'
                                    }
                                />
                                <p className="text-xs text-muted-foreground">
                                    {t(
                                        "From the service account's JSON key. Give that account Viewer access on the GA4 property. The key is stored encrypted and never shown again.",
                                    )}
                                </p>
                                <InputError message={errors.private_key} />
                            </div>

                            <div className="flex items-center gap-3">
                                <Button disabled={processing}>
                                    {t('Save')}
                                </Button>
                                {analytics.configured && (
                                    <Button variant="outline" asChild>
                                        <Link
                                            href={IntegrationsController.destroy()}
                                            as="button"
                                            preserveScroll
                                        >
                                            {t('Disconnect')}
                                        </Link>
                                    </Button>
                                )}
                            </div>
                        </>
                    )}
                </Form>
            </div>
        </>
    );
}

Integrations.layout = {
    breadcrumbs: [{ title: 'Integrations', href: editIntegrations }],
};
