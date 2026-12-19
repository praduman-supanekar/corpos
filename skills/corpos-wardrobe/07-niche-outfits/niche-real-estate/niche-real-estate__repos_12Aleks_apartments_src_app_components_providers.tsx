/* SOURCE: genome-vault/niche-real-estate/repos/12Aleks_apartments/src/app/components/providers.tsx */
'use client'

import {NextUIProvider} from '@nextui-org/react'

export function Providers({children}: { children: React.ReactNode }) {
    return (
        <NextUIProvider>
            {children}
        </NextUIProvider>
    )
}