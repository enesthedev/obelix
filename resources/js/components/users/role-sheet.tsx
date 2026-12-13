import { Form } from '@inertiajs/react';
import RolesController from '@/actions/App/Http/Controllers/RolesController';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Sheet,
    SheetClose,
    SheetContent,
    SheetDescription,
    SheetTitle,
} from '@/components/ui/sheet';
import { Spinner } from '@/components/ui/spinner';
import { useTranslation } from '@/lib/i18n';
import type { ManagedRole, PermissionOption } from '@/types';

/**
 * A role on the right, like a user: its name and the permissions it grants. Without `role` it adds one. Built-in roles
 * keep their name and can't be deleted.
 */
export function RoleSheet({
    open,
    onOpenChange,
    role,
    permissions,
    grantable,
    onDelete,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    role: ManagedRole | null;
    permissions: PermissionOption[];
    /** The permissions the viewer holds and may hand out; the others show greyed and stay as they are. */
    grantable: string[];
    onDelete: (role: ManagedRole) => void;
}) {
    const { t, choice } = useTranslation();

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent className="w-full gap-0 p-0 sm:max-w-md">
                <header className="grid gap-1 border-b px-6 pt-7 pb-6">
                    <SheetTitle className="text-[15px] leading-tight">
                        {role ? role.label : t('New role')}
                    </SheetTitle>
                    <SheetDescription className="text-[13px]">
                        {role
                            ? choice(
                                  ':count user|:count users',
                                  role.usersCount,
                              )
                            : t(
                                  'Everyone with this role can do what is ticked here.',
                              )}
                    </SheetDescription>
                </header>

                <Form
                    {...(role
                        ? RolesController.update.form(role.id)
                        : RolesController.store.form())}
                    options={{ preserveScroll: true, preserveState: true }}
                    onSuccess={() => onOpenChange(false)}
                    className="flex min-h-0 flex-1 flex-col"
                >
                    {({ processing, errors }) => (
                        <>
                            <div className="grid flex-1 content-start gap-6 overflow-y-auto px-6 py-6">
                                <div className="grid gap-2">
                                    <Label htmlFor="role-name">
                                        {t('Name')}
                                    </Label>
                                    <Input
                                        id="role-name"
                                        name="name"
                                        autoComplete="off"
                                        defaultValue={role?.label}
                                        disabled={role?.builtIn}
                                        placeholder={t('Editor')}
                                        required
                                    />
                                    {role?.builtIn && (
                                        <p className="text-xs text-muted-foreground">
                                            {t(
                                                'Built-in roles keep their name.',
                                            )}
                                        </p>
                                    )}
                                    <InputError message={errors.name} />
                                </div>

                                <fieldset className="grid gap-1">
                                    <legend className="mb-2 text-sm font-medium">
                                        {t('Permissions')}
                                    </legend>
                                    {permissions.map((permission) => (
                                        <Label
                                            key={permission.value}
                                            className="-mx-2 flex min-h-9 cursor-pointer items-center gap-3 rounded-md px-2 font-normal hover:bg-row-hover has-disabled:cursor-not-allowed has-disabled:text-muted-foreground has-disabled:hover:bg-transparent"
                                        >
                                            <Checkbox
                                                name="permissions[]"
                                                value={permission.value}
                                                disabled={
                                                    !grantable.includes(
                                                        permission.value,
                                                    )
                                                }
                                                defaultChecked={role?.permissions.includes(
                                                    permission.value,
                                                )}
                                            />
                                            {permission.label}
                                        </Label>
                                    ))}
                                    {grantable.length < permissions.length && (
                                        <p className="mt-1 text-xs text-muted-foreground">
                                            {t(
                                                'You can only hand out permissions you have yourself.',
                                            )}
                                        </p>
                                    )}
                                    <InputError message={errors.permissions} />
                                </fieldset>
                            </div>

                            <footer className="flex items-center gap-2 border-t px-6 py-4">
                                {role && !role.builtIn && (
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        className="-ml-3 text-destructive hover:bg-destructive/10 hover:text-destructive"
                                        onClick={() => onDelete(role)}
                                    >
                                        {t('Delete role')}
                                    </Button>
                                )}
                                <div className="ml-auto flex gap-2">
                                    <SheetClose asChild>
                                        <Button variant="secondary" size="sm">
                                            {t('Cancel')}
                                        </Button>
                                    </SheetClose>
                                    <Button
                                        type="submit"
                                        size="sm"
                                        disabled={processing}
                                    >
                                        {processing && <Spinner />}
                                        {role ? t('Save') : t('Add role')}
                                    </Button>
                                </div>
                            </footer>
                        </>
                    )}
                </Form>
            </SheetContent>
        </Sheet>
    );
}
