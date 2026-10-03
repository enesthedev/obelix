import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useInitials } from '@/hooks/use-initials';

/** Overlapping initials with a "+n" overflow (DESIGN.md: Table). */
export function AvatarGroup({
    names,
    max = 3,
}: {
    names: string[];
    max?: number;
}) {
    const getInitials = useInitials();
    const hidden = names.length - max;

    return (
        <div className="flex -space-x-2">
            {names.slice(0, max).map((name) => (
                <Avatar
                    key={name}
                    className="size-7 rounded-full ring-2 ring-surface"
                    title={name}
                >
                    <AvatarFallback className="bg-muted text-[11px] font-medium">
                        {getInitials(name)}
                    </AvatarFallback>
                </Avatar>
            ))}
            {hidden > 0 && (
                <span className="flex size-7 items-center justify-center rounded-full bg-primary text-[11px] font-medium text-primary-foreground tabular-nums ring-2 ring-surface">
                    +{hidden}
                </span>
            )}
        </div>
    );
}
