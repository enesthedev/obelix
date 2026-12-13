/** A row of the users table (UsersController@index). */
export type ManagedUser = {
    id: number;
    name: string;
    email: string;
    emailVerified: boolean;
    roleId: number | null;
    createdAt: string | null;
    /** Whether the signed-in user may edit or delete this account. */
    manageable: boolean;
};

/** A role as the role picker and filter list it. */
export type RoleOption = {
    id: number;
    name: string;
    label: string;
    /** Whether the signed-in user may give this role; the picker offers only these. */
    assignable?: boolean;
};

/** A row of the roles table (RolesController@index). */
export type ManagedRole = RoleOption & {
    builtIn: boolean;
    locked: boolean;
    permissions: string[];
    usersCount: number;
};

export type PermissionOption = {
    value: string;
    label: string;
};

/** Laravel's length-aware paginator as Inertia receives it. */
export type Paginated<T> = {
    data: T[];
    current_page: number;
    last_page: number;
    from: number | null;
    to: number | null;
    total: number;
    prev_page_url: string | null;
    next_page_url: string | null;
};
