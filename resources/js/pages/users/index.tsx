import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    ArrowDown,
    ArrowUp,
    ChevronRight,
    Lock,
    Plus,
    Search,
    Users as UsersIcon,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import UsersController from '@/actions/App/Http/Controllers/UsersController';
import { Panel } from '@/components/panel';
import { ConfirmDeleteDialog } from '@/components/users/confirm-delete-dialog';
import { UserSheet } from '@/components/users/user-sheet';
import { UsersHeader } from '@/components/users/users-header';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { useInitials } from '@/hooks/use-initials';
import { useLocalizedRoute, useTranslation } from '@/lib/i18n';
import { rise } from '@/lib/motion';
import { cn } from '@/lib/utils';
import usersIndex from '@/routes/users/index/index';
import type { ManagedUser, Paginated, RoleOption } from '@/types';

type Sort = 'name' | 'email' | 'created_at';

type Filters = {
    search: string;
    role: number | null;
    sort: Sort;
    direction: 'asc' | 'desc';
};

type Props = {
    users: Paginated<ManagedUser>;
    roles: RoleOption[];
    filters: Filters;
};

const MotionPanel = motion.create(Panel);

export default function Users({ users, roles, filters }: Props) {
    const { t, locale } = useTranslation();
    const { auth } = usePage().props;
    const usersRoute = useLocalizedRoute(usersIndex);
    const getInitials = useInitials();
    const [search, setSearch] = useState(filters.search);
    const [loading, setLoading] = useState(false);
    const [editing, setEditing] = useState<ManagedUser | null>(null);
    const [formOpen, setFormOpen] = useState(false);
    const [deleting, setDeleting] = useState<ManagedUser | null>(null);

    const openUser = (user: ManagedUser | null) => {
        setEditing(user);
        setFormOpen(true);
    };

    const roleLabel = (id: number | null) =>
        roles.find((role) => role.id === id)?.label;
    const joined = new Intl.DateTimeFormat(locale, { dateStyle: 'medium' });

    const visit = (changes: Partial<Filters>) => {
        const next = { ...filters, search, ...changes };

        router.get(
            usersRoute({
                query: {
                    search: next.search || undefined,
                    role: next.role ?? undefined,
                    sort: next.sort,
                    direction: next.direction,
                },
            }).url,
            {},
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
                onStart: () => setLoading(true),
                onFinish: () => setLoading(false),
            },
        );
    };

    // Search as you type, once typing pauses.
    useEffect(() => {
        if (search === filters.search) {
            return;
        }

        const timer = setTimeout(() => visit({ search }), 300);

        return () => clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [search]);

    const sortBy = (sort: Sort) =>
        visit({
            sort,
            direction:
                filters.sort === sort && filters.direction === 'asc'
                    ? 'desc'
                    : 'asc',
        });

    const filtered = filters.search !== '' || filters.role !== null;

    return (
        <>
            <Head title={t('Users')} />
            <UsersHeader
                actions={
                    <Button size="sm" onClick={() => openUser(null)}>
                        <Plus />
                        {t('New user')}
                    </Button>
                }
            />

            <MotionPanel
                variants={rise}
                initial="initial"
                animate="animate"
                className="mb-12 gap-0 px-0 pt-5 pb-2 sm:px-0"
            >
                <div className="mb-4 flex flex-col gap-2 px-4 sm:flex-row sm:items-center sm:px-6">
                    <div className="relative flex-1 sm:max-w-72">
                        <Search
                            aria-hidden
                            className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
                        />
                        <Input
                            type="search"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder={t('Search by name or email')}
                            aria-label={t('Search users')}
                            className="pl-8"
                        />
                    </div>
                    <Select
                        value={filters.role ? String(filters.role) : 'all'}
                        onValueChange={(value) =>
                            visit({ role: value === 'all' ? null : +value })
                        }
                    >
                        <SelectTrigger
                            aria-label={t('Role')}
                            className="sm:w-44"
                        >
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">
                                {t('All roles')}
                            </SelectItem>
                            {roles.map((role) => (
                                <SelectItem
                                    key={role.id}
                                    value={String(role.id)}
                                >
                                    {role.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                {users.data.length === 0 ? (
                    <div className="flex flex-col items-center justify-center gap-3 py-20 text-center">
                        <span className="grid size-12 place-items-center rounded-full bg-muted">
                            <UsersIcon
                                aria-hidden
                                className="size-4 text-muted-foreground"
                                strokeWidth={1.5}
                            />
                        </span>
                        <div className="grid gap-1">
                            <p className="text-sm font-medium">
                                {t('No users found')}
                            </p>
                            <p className="text-xs text-muted-foreground">
                                {filtered
                                    ? t('Try another search or role.')
                                    : t('Add the first user to get started.')}
                            </p>
                        </div>
                        {filtered && (
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                    setSearch('');
                                    visit({ search: '', role: null });
                                }}
                            >
                                {t('Clear filters')}
                            </Button>
                        )}
                    </div>
                ) : (
                    <div
                        aria-busy={loading}
                        className={cn(
                            // Rows run edge to edge, so the hover band meets the card's sides (Ghost's lists).
                            'transition-opacity duration-150 [&_td:first-child]:pl-4 sm:[&_td:first-child]:pl-6 [&_td:last-child]:pr-4 sm:[&_td:last-child]:pr-6 [&_th:first-child]:pl-4 sm:[&_th:first-child]:pl-6 [&_th:last-child]:pr-4 sm:[&_th:last-child]:pr-6',
                            loading && 'opacity-60',
                        )}
                    >
                        <Table>
                            <TableHeader>
                                <TableRow className="hover:bg-transparent">
                                    <SortableHead
                                        label={t('Name')}
                                        column="name"
                                        filters={filters}
                                        onSort={sortBy}
                                    />
                                    <TableHead>{t('Role')}</TableHead>
                                    <SortableHead
                                        label={t('Created')}
                                        column="created_at"
                                        filters={filters}
                                        onSort={sortBy}
                                        className="hidden sm:table-cell"
                                    />
                                    <TableHead className="w-10" />
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {users.data.map((user) => (
                                    <TableRow
                                        key={user.id}
                                        data-state={
                                            formOpen && editing?.id === user.id
                                                ? 'selected'
                                                : undefined
                                        }
                                        className={cn(
                                            'group relative',
                                            user.manageable && 'cursor-pointer',
                                        )}
                                    >
                                        <TableCell>
                                            <div className="flex min-w-0 items-center gap-3">
                                                <Avatar className="size-8 rounded-full">
                                                    <AvatarFallback className="rounded-full bg-muted text-xs text-foreground">
                                                        {getInitials(user.name)}
                                                    </AvatarFallback>
                                                </Avatar>
                                                <div className="grid min-w-0 justify-items-start leading-tight">
                                                    {/* The whole row is the button (Ghost's member list): its ::after covers the row. */}
                                                    {user.manageable ? (
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                openUser(user)
                                                            }
                                                            className="max-w-full truncate text-left text-sm font-semibold outline-hidden after:absolute after:inset-0 after:rounded-[3px] focus-visible:after:ring-2 focus-visible:after:ring-ring/50 focus-visible:after:ring-inset"
                                                        >
                                                            {user.name}
                                                        </button>
                                                    ) : (
                                                        <span className="max-w-full truncate text-sm font-semibold">
                                                            {user.name}
                                                        </span>
                                                    )}
                                                    <span className="max-w-full truncate text-xs text-muted-foreground">
                                                        {user.email}
                                                        {user.id ===
                                                            auth.user.id &&
                                                            ` · ${t('you')}`}
                                                    </span>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-1.5">
                                                <Badge
                                                    variant={
                                                        user.roleId
                                                            ? 'secondary'
                                                            : 'outline'
                                                    }
                                                >
                                                    {roleLabel(user.roleId) ??
                                                        t('No role')}
                                                </Badge>
                                                {!user.emailVerified && (
                                                    <Badge variant="outline">
                                                        {t('Unverified')}
                                                    </Badge>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell className="hidden text-muted-foreground tabular-nums sm:table-cell">
                                            {user.createdAt &&
                                                joined.format(
                                                    new Date(user.createdAt),
                                                )}
                                        </TableCell>
                                        <TableCell className="w-10 text-right text-muted-foreground">
                                            {user.manageable ? (
                                                <ChevronRight
                                                    aria-hidden
                                                    className="ml-auto size-4 opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-has-focus-visible:opacity-100 group-data-[state=selected]:opacity-100"
                                                />
                                            ) : (
                                                <Lock
                                                    aria-label={t(
                                                        'Only someone with more permissions can change this account.',
                                                    )}
                                                    className="ml-auto size-3.5"
                                                    strokeWidth={1.5}
                                                />
                                            )}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                )}

                {users.total > 0 && (
                    <footer className="flex items-center justify-between gap-3 border-t px-4 pt-3 sm:px-6">
                        <p className="text-[13px] text-muted-foreground tabular-nums">
                            {t(':from–:to of :total', {
                                from: users.from ?? 0,
                                to: users.to ?? 0,
                                total: users.total,
                            })}
                        </p>
                        <div className="flex gap-2">
                            <PageLink href={users.prev_page_url}>
                                {t('Previous')}
                            </PageLink>
                            <PageLink href={users.next_page_url}>
                                {t('Next')}
                            </PageLink>
                        </div>
                    </footer>
                )}
            </MotionPanel>

            <UserSheet
                key={editing?.id ?? 'new'}
                open={formOpen}
                onOpenChange={setFormOpen}
                user={editing}
                roles={roles}
                onDelete={(user) => {
                    setFormOpen(false);
                    setDeleting(user);
                }}
            />

            <ConfirmDeleteDialog
                open={deleting !== null}
                onOpenChange={(open) => !open && setDeleting(null)}
                title={t('Delete :name?', { name: deleting?.name ?? '' })}
                description={t(
                    'Their account and everything tied to it is removed for good.',
                )}
                action={
                    deleting ? UsersController.destroy.form(deleting.id) : null
                }
                errorKey="user"
            />
        </>
    );
}

function SortableHead({
    label,
    column,
    filters,
    onSort,
    className,
}: {
    label: string;
    column: Sort;
    filters: Filters;
    onSort: (column: Sort) => void;
    className?: string;
}) {
    const active = filters.sort === column;
    const Arrow = filters.direction === 'asc' ? ArrowUp : ArrowDown;

    return (
        <TableHead
            className={className}
            aria-sort={
                active
                    ? filters.direction === 'asc'
                        ? 'ascending'
                        : 'descending'
                    : undefined
            }
        >
            <button
                type="button"
                onClick={() => onSort(column)}
                className="inline-flex items-center gap-1 uppercase outline-hidden hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50"
            >
                {label}
                {active && <Arrow aria-hidden className="size-3" />}
            </button>
        </TableHead>
    );
}

function PageLink({
    href,
    children,
}: {
    href: string | null;
    children: string;
}) {
    return href ? (
        <Button variant="outline" size="sm" asChild>
            <Link href={href} preserveScroll preserveState>
                {children}
            </Link>
        </Button>
    ) : (
        <Button variant="outline" size="sm" disabled>
            {children}
        </Button>
    );
}

Users.layout = {
    breadcrumbs: [{ title: 'Users', href: usersIndex }],
};
