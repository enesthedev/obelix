import { useId } from 'react';
import InputError from '@/components/input-error';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useTranslation } from '@/lib/i18n';

export type SeoFields = {
    slug: string;
    meta_title: string;
    meta_description: string;
};

/** A URL slug: lowercase ASCII words joined by hyphens ("Çok güzel" → "cok-guzel"). */
export function slugify(value: string): string {
    return value
        .replace(/ı/g, 'i')
        .normalize('NFKD')
        .replace(/[̀-ͯ]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

const LIMITS = { meta_title: 70, meta_description: 160 } as const;

/** The slug and search fields of one language. */
export function SeoDialog({
    open,
    onOpenChange,
    language,
    fields,
    errors,
    onChange,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    /** The language's name, shown in the description. */
    language: string;
    fields: SeoFields;
    errors: Partial<Record<keyof SeoFields, string>>;
    onChange: (patch: Partial<SeoFields>) => void;
}) {
    const { t } = useTranslation();
    const id = useId();

    const count = (field: keyof typeof LIMITS) => (
        <span className="text-muted-foreground tabular-nums">
            {fields[field].length}/{LIMITS[field]}
        </span>
    );

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{t('SEO')}</DialogTitle>
                    <DialogDescription>
                        {t('The address and search preview in :language.', {
                            language,
                        })}
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                    <div className="space-y-1.5">
                        <Label htmlFor={`${id}-slug`}>{t('URL slug')}</Label>
                        <Input
                            id={`${id}-slug`}
                            value={fields.slug}
                            onChange={(event) =>
                                onChange({ slug: event.target.value })
                            }
                            onBlur={(event) =>
                                onChange({ slug: slugify(event.target.value) })
                            }
                            aria-invalid={Boolean(errors.slug)}
                            className="font-mono"
                        />
                        <InputError message={errors.slug} />
                    </div>
                    <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-3">
                            <Label htmlFor={`${id}-title`}>
                                {t('Meta title')}
                            </Label>
                            {count('meta_title')}
                        </div>
                        <Input
                            id={`${id}-title`}
                            value={fields.meta_title}
                            maxLength={LIMITS.meta_title}
                            onChange={(event) =>
                                onChange({ meta_title: event.target.value })
                            }
                            aria-invalid={Boolean(errors.meta_title)}
                        />
                        <InputError message={errors.meta_title} />
                    </div>
                    <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-3">
                            <Label htmlFor={`${id}-description`}>
                                {t('Meta description')}
                            </Label>
                            {count('meta_description')}
                        </div>
                        <Textarea
                            id={`${id}-description`}
                            rows={3}
                            value={fields.meta_description}
                            maxLength={LIMITS.meta_description}
                            onChange={(event) =>
                                onChange({
                                    meta_description: event.target.value,
                                })
                            }
                            aria-invalid={Boolean(errors.meta_description)}
                        />
                        <InputError message={errors.meta_description} />
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
