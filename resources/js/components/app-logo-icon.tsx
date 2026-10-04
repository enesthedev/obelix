import type { SVGAttributes } from 'react';

/** The Obelix mark: an o standing on its plinth (.github/assets/logo-*.svg). */
export default function AppLogoIcon(props: SVGAttributes<SVGElement>) {
    return (
        <svg
            {...props}
            viewBox="0 54 124 161"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                fillRule="evenodd"
                d="M0 116A62 62 0 1 1 124 116A62 62 0 1 1 0 116ZM26 116A36 37.5 0 1 0 98 116A36 37.5 0 1 0 26 116Z"
            />
            <path d="M0 189H124V215H0Z" />
        </svg>
    );
}
