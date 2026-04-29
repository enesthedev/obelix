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
                aria-label={t('Search')}
                title={`${t('Search')} ⌘K`}
                className="inline-flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors duration-150 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
            >
                <Search className="size-5" strokeWidth={1.5} />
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
