import { usePage } from '@inertiajs/react';
import AppLogoIcon from '@/components/app-logo-icon';

/** The product mark and name, as in the sidebar header. */
export default function AppLogo() {
    const { name } = usePage().props;

    return (
        <>
            <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground">
                <AppLogoIcon className="h-4 fill-current" />
            </span>
            <span className="truncate text-[15px] font-semibold">{name}</span>
        </>
    );
}
