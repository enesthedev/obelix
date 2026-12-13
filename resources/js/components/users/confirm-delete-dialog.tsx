import { Form } from '@inertiajs/react';
import type { RouteFormDefinition } from '@/wayfinder';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogTitle,
} from '@/components/ui/dialog';
import { useTranslation } from '@/lib/i18n';

/** Asks before deleting; a refusal from the server (`error`) shows inside the dialog. */
export function ConfirmDeleteDialog({
    open,
    onOpenChange,
    title,
    description,
    action,
    errorKey,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    title: string;
    description: string;
    action: RouteFormDefinition<'post'> | null;
    errorKey: string;
}) {
    const { t } = useTranslation();

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogTitle>{title}</DialogTitle>
                <DialogDescription>{description}</DialogDescription>

                {action && (
                    <Form
                        {...action}
                        options={{ preserveScroll: true, preserveState: true }}
                        onSuccess={() => onOpenChange(false)}
                        className="space-y-6"
                    >
                        {({ processing, errors }) => (
                            <>
                                <InputError message={errors[errorKey]} />
                                <DialogFooter className="gap-2">
                                    <DialogClose asChild>
                                        <Button variant="secondary">
                                            {t('Cancel')}
                                        </Button>
                                    </DialogClose>
                                    <Button
                                        type="submit"
                                        variant="destructive"
                                        disabled={processing}
                                    >
                                        {t('Delete')}
                                    </Button>
                                </DialogFooter>
                            </>
                        )}
                    </Form>
                )}
            </DialogContent>
        </Dialog>
    );
}
