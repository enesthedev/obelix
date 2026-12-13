import { Form, usePage } from '@inertiajs/react';
import UsersController from '@/actions/App/Http/Controllers/UsersController';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Sheet,
    SheetClose,
    SheetContent,
    SheetDescription,
    SheetTitle,
} from '@/components/ui/sheet';
import { Spinner } from '@/components/ui/spinner';
import { useInitials } from '@/hooks/use-initials';
import { useTranslation } from '@/lib/i18n';
import type { ManagedUser, RoleOption } from '@/types';

/**
 * Ghost's member panel: a row opens the account on the right, with the list still behind it. Without `user` it adds
 * one. A blank password keeps the current one; delete sits at the bottom, away from Save.
 */
export function UserSheet({
    open,
    onOpenChange,
    user,
    roles,
    onDelete,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    user: ManagedUser | null;
    roles: RoleOption[];
    onDelete: (user: ManagedUser) => void;
}) {
    const { t, locale } = useTranslation();
    const { auth } = usePage().props;
    const getInitials = useInitials();
    // Only roles the viewer may give; the server refuses the rest.
    const assignable = roles.filter((role) => role.assignable);
    const defaultRole =
        user?.roleId ?? assignable.find((role) => role.name === 'user')?.id;
    const roleLabel = roles.find((role) => role.id === user?.roleId)?.label;

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent className="w-full gap-0 p-0 sm:max-w-md">
                <header className="flex items-center gap-4 border-b px-6 pt-7 pb-6">
                    {user && (
                        <Avatar className="size-12 rounded-full">
                            <AvatarFallback className="rounded-full bg-muted text-sm text-foreground">
                                {getInitials(user.name)}
                            </AvatarFallback>
                        </Avatar>
                    )}
                    <div className="grid min-w-0 gap-1">
                        <SheetTitle className="truncate text-[15px] leading-tight">
                            {user ? user.name : t('New user')}
                        </SheetTitle>
                        <SheetDescription className="truncate text-[13px]">
                            {user
                                ? user.email
                                : t(
                                      'They can sign in right away with this email and password.',
                                  )}
                        </SheetDescription>
                        {user && (
                            <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                                <Badge variant="secondary">
                                    {roleLabel ?? t('No role')}
                                </Badge>
                                {user.createdAt && (
                                    <span>
                                        {t('Created :date', {
                                            date: new Intl.DateTimeFormat(
                                                locale,
                                                { dateStyle: 'medium' },
                                            ).format(new Date(user.createdAt)),
                                        })}
                                    </span>
                                )}
                            </div>
                        )}
                    </div>
                </header>

                <Form
                    {...(user
                        ? UsersController.update.form(user.id)
                        : UsersController.store.form())}
                    options={{ preserveScroll: true, preserveState: true }}
                    onSuccess={() => onOpenChange(false)}
                    className="flex min-h-0 flex-1 flex-col"
                >
                    {({ processing, errors }) => (
                        <>
                            <div className="grid flex-1 content-start gap-6 overflow-y-auto px-6 py-6">
                                <div className="grid gap-2">
                                    <Label htmlFor="user-name">
                                        {t('Name')}
                                    </Label>
                                    <Input
                                        id="user-name"
                                        name="name"
                                        autoComplete="off"
                                        defaultValue={user?.name}
                                        required
                                    />
                                    <InputError message={errors.name} />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="user-email">
                                        {t('Email address')}
                                    </Label>
                                    <Input
                                        id="user-email"
                                        name="email"
                                        type="email"
                                        autoComplete="off"
                                        defaultValue={user?.email}
                                        required
                                    />
                                    <InputError message={errors.email} />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="user-role">
                                        {t('Role')}
                                    </Label>
                                    <Select
                                        name="role_id"
                                        defaultValue={
                                            defaultRole
                                                ? String(defaultRole)
                                                : undefined
                                        }
                                        required
                                    >
                                        <SelectTrigger id="user-role">
                                            <SelectValue
                                                placeholder={t('Choose a role')}
                                            />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {assignable.map((role) => (
                                                <SelectItem
                                                    key={role.id}
                                                    value={String(role.id)}
                                                >
                                                    {role.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <InputError message={errors.role_id} />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="user-password">
                                        {t('Password')}
                                    </Label>
                                    <PasswordInput
                                        id="user-password"
                                        name="password"
                                        autoComplete="new-password"
                                        placeholder={
                                            user ? t('Leave blank to keep') : ''
                                        }
                                        required={!user}
                                    />
                                    <InputError message={errors.password} />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="user-password-confirmation">
                                        {t('Confirm password')}
                                    </Label>
                                    <PasswordInput
                                        id="user-password-confirmation"
                                        name="password_confirmation"
                                        autoComplete="new-password"
                                        required={!user}
                                    />
                                </div>
                            </div>

                            <footer className="flex items-center gap-2 border-t px-6 py-4">
                                {user && user.id !== auth.user.id && (
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        className="-ml-3 text-destructive hover:bg-destructive/10 hover:text-destructive"
                                        onClick={() => onDelete(user)}
                                    >
                                        {t('Delete user')}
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
                                        {user ? t('Save') : t('Add user')}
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
