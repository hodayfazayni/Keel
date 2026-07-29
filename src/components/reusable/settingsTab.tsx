import Link from "next/link";

interface SettingsTabProps{
    slug: string
}

export function SettingsTab({slug}: SettingsTabProps){
    return(
        <Link href={`/dashboard/${slug}/billing`}>
            Billing
        </Link>
    )
}