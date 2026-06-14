import { router } from '@inertiajs/react';
import { Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
    CommandDialog,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from '@/components/ui/command';
import { useSidebar } from '@/components/ui/sidebar';
import { useTranslation } from '@/lib/i18n';
import { toUrl } from '@/lib/utils';
import { useNavigation } from '@/navigation';
import type { NavItem } from '@/types';

/** The sidebar search button and the ⌘K palette it opens. */
export function CommandPalette() {
    const [open, setOpen] = useState(false);
    const { setOpenMobile } = useSidebar();
    const navigation = useNavigation();
    const { t } = useTranslation();
    const groups = [
        ...navigation.main.map((group) => ({
            heading: t(group.label ?? 'Pages'),
            items: group.items,
        })),
        { heading: t('Settings'), items: navigation.settings },
    ];

    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'k' && (event.metaKey || event.ctrlKey)) {
                event.preventDefault();
                setOpen((current) => !current);
            }
        };

        window.addEventListener('keydown', onKeyDown);

        return () => window.removeEventListener('keydown', onKeyDown);
    }, []);

    const go = (item: NavItem) => {
        setOpen(false);
        setOpenMobile(false);
        router.visit(item.href);
    };

    return (
        <>
            <button
                type="button"
                onClick={() => setOpen(true)}
                className="flex h-9 w-full items-center justify-between gap-2 rounded-full border bg-surface pr-2 pl-3 text-muted-foreground transition-[box-shadow,color] duration-150 group-data-[collapsible=icon]:size-8 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0 hover:text-foreground hover:shadow-xs focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
            >
                <span className="flex items-center gap-2">
                    <Search className="size-4" />
                    <span className="group-data-[collapsible=icon]:hidden">
                        {t('Search')}
                    </span>
                </span>
                <kbd className="rounded-md px-1.5 text-xs text-muted-foreground/80 group-data-[collapsible=icon]:hidden">
                    ⌘K
                </kbd>
            </button>
            <CommandDialog open={open} onOpenChange={setOpen}>
                <CommandInput placeholder={t('Search pages and settings')} />
                <CommandList>
                    <CommandEmpty>
                        {t('Nothing matches that search.')}
                    </CommandEmpty>
                    {groups.map((group) => (
                        <CommandGroup
                            key={group.heading}
                            heading={group.heading}
                        >
                            {group.items.map((item) => (
                                <CommandItem
                                    key={toUrl(item.href)}
                                    value={`${group.heading} ${t(item.title)}`}
                                    onSelect={() => go(item)}
                                >
                                    {item.icon && <item.icon />}
                                    {t(item.title)}
                                </CommandItem>
                            ))}
                        </CommandGroup>
                    ))}
                </CommandList>
            </CommandDialog>
        </>
    );
}
