import { HugeiconsIcon } from "@hugeicons/react";
import { Button } from "../ui/button";
import { BookOpen, ClockIcon, HomeIcon, MoonIcon, User } from "@hugeicons/core-free-icons";

export function Navigation() {
    return (
        <div className="flex items-center justify-center gap-2 absolute bottom-4 left-1/2 -translate-x-1/2 border rounded-lg z-100! p-1 bg-card">
            <Button variant={"ghost"} size={'icon-lg'}>
                <HugeiconsIcon icon={HomeIcon}/>
            </Button>
            <Button variant={"ghost"} size={'icon-lg'}>
                <HugeiconsIcon icon={MoonIcon}/>
            </Button>
            <Button variant={"ghost"} size={'icon-lg'}>
                <HugeiconsIcon icon={BookOpen}/>
            </Button>
            <Button variant={"ghost"} size={'icon-lg'}>
                <HugeiconsIcon icon={ClockIcon}/>
            </Button>
        </div>
    )
}