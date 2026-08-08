import { usePage } from '@inertiajs/react';
import AppLogoIcon from '@/components/app-logo-icon';

/** Sized to sit on the same 16px axis as the sidebar's nav icons. */
export default function AppLogo() {
    const { name } = usePage().props;

    return (
        <>
            <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground">
                <AppLogoIcon className="h-3.5 fill-current" />
            </span>
            <span className="truncate text-[15px] font-semibold">{name}</span>
        </>
    );
}
