import { Head } from '@inertiajs/react';
import { ChevronRight, Lock, Plus } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import RolesController from '@/actions/App/Http/Controllers/RolesController';
import { Panel } from '@/components/panel';
import { ConfirmDeleteDialog } from '@/components/users/confirm-delete-dialog';
import { RoleSheet } from '@/components/users/role-sheet';
import { UsersHeader } from '@/components/users/users-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { useTranslation } from '@/lib/i18n';
import { rise } from '@/lib/motion';
import { cn } from '@/lib/utils';
import rolesIndex from '@/routes/roles/index/index';
import usersIndex from '@/routes/users/index/index';
import type { ManagedRole, PermissionOption } from '@/types';

type Props = {
    roles: ManagedRole[];
    permissions: PermissionOption[];
    grantable: string[];
};

const MotionPanel = motion.create(Panel);

export default function Roles({ roles, permissions, grantable }: Props) {
    const { t, choice } = useTranslation();
    const [editing, setEditing] = useState<ManagedRole | null>(null);
    const [formOpen, setFormOpen] = useState(false);
    const [deleting, setDeleting] = useState<ManagedRole | null>(null);

    const openRole = (role: ManagedRole | null) => {
        setEditing(role);
        setFormOpen(true);
    };

    const permissionLabels = (role: ManagedRole) =>
        permissions
            .filter((permission) => role.permissions.includes(permission.value))
            .map((permission) => permission.label);

    return (
        <>
            <Head title={t('Roles')} />
            <UsersHeader
                actions={
                    <Button size="sm" onClick={() => openRole(null)}>
                        <Plus />
                        {t('New role')}
                    </Button>
                }
            />

            <MotionPanel
                variants={rise}
                initial="initial"
                animate="animate"
                // Rows run edge to edge, so the hover band meets the card's sides.
                className="mb-12 px-0 pt-3 pb-2 sm:px-0 [&_td:first-child]:pl-4 sm:[&_td:first-child]:pl-6 [&_td:last-child]:pr-4 sm:[&_td:last-child]:pr-6 [&_th:first-child]:pl-4 sm:[&_th:first-child]:pl-6 [&_th:last-child]:pr-4 sm:[&_th:last-child]:pr-6"
            >
                <Table>
                    <TableHeader>
                        <TableRow className="hover:bg-transparent">
                            <TableHead>{t('Role')}</TableHead>
                            <TableHead>{t('Permissions')}</TableHead>
                            <TableHead className="text-right">
                                {t('Users')}
                            </TableHead>
                            <TableHead className="w-10" />
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {roles.map((role) => {
                            const labels = permissionLabels(role);

                            return (
                                <TableRow
                                    key={role.id}
                                    data-state={
                                        formOpen && editing?.id === role.id
                                            ? 'selected'
                                            : undefined
                                    }
                                    className={cn(
                                        'group relative',
                                        !role.locked && 'cursor-pointer',
                                    )}
                                >
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            {/* The whole row is the button: its ::after covers the row. */}
                                            {role.locked ? (
                                                <span className="text-sm font-semibold">
                                                    {role.label}
                                                </span>
                                            ) : (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        openRole(role)
                                                    }
                                                    className="text-left text-sm font-semibold outline-hidden after:absolute after:inset-0 after:rounded-[3px] focus-visible:after:ring-2 focus-visible:after:ring-ring/50 focus-visible:after:ring-inset"
                                                >
                                                    {role.label}
                                                </button>
                                            )}
                                            {role.builtIn && (
                                                <Badge variant="outline">
                                                    {t('Built-in')}
                                                </Badge>
                                            )}
                                        </div>
                                    </TableCell>
                                    <TableCell className="max-w-md whitespace-normal text-muted-foreground">
                                        {role.locked
                                            ? t('Everything, always')
                                            : labels.length > 0
                                              ? labels.join(', ')
                                              : t('Signed-in pages only')}
                                    </TableCell>
                                    <TableCell className="text-right text-sm font-medium tabular-nums">
                                        {role.usersCount}
                                    </TableCell>
                                    <TableCell className="w-10 text-right text-muted-foreground">
                                        {role.locked ? (
                                            <Lock
                                                aria-label={t(
                                                    'The super admin role cannot be changed.',
                                                )}
                                                className="ml-auto size-3.5"
                                                strokeWidth={1.5}
                                            />
                                        ) : (
                                            <ChevronRight
                                                aria-hidden
                                                className="ml-auto size-4 opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-has-focus-visible:opacity-100 group-data-[state=selected]:opacity-100"
                                            />
                                        )}
                                    </TableCell>
                                </TableRow>
                            );
                        })}
                    </TableBody>
                </Table>
            </MotionPanel>

            <RoleSheet
                key={editing?.id ?? 'new'}
                open={formOpen}
                onOpenChange={setFormOpen}
                role={editing}
                permissions={permissions}
                grantable={grantable}
                onDelete={(role) => {
                    setFormOpen(false);
                    setDeleting(role);
                }}
            />

            <ConfirmDeleteDialog
                open={deleting !== null}
                onOpenChange={(open) => !open && setDeleting(null)}
                title={t('Delete the :name role?', {
                    name: deleting?.label ?? '',
                })}
                description={
                    deleting && deleting.usersCount > 0
                        ? choice(
                              ':count user still has this role. Move them to another role first.|:count users still have this role. Move them to another role first.',
                              deleting.usersCount,
                          )
                        : t('Nobody has this role, so nothing else changes.')
                }
                action={
                    deleting ? RolesController.destroy.form(deleting.id) : null
                }
                errorKey="role"
            />
        </>
    );
}

Roles.layout = {
    breadcrumbs: [
        { title: 'Users', href: usersIndex },
        { title: 'Roles', href: rolesIndex },
    ],
};
