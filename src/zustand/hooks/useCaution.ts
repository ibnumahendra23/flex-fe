import {
    useContext,
    useEffect,
} from "react";
import {
    UNSAFE_NavigationContext as NavigationContext,
    Navigator,
} from "react-router-dom";

export function useCaution(when: boolean, message: string) {
    const navigator = useContext(NavigationContext).navigator as Navigator;

    useEffect(() => {
        if (!when) return;

        const originalPush = navigator.push;
        const originalReplace = navigator.replace;

        navigator.push = (...args: any[]) => {
            const confirmed = window.confirm(message);
            if (confirmed) {
                originalPush(...args);
            }
        };

        navigator.replace = (...args: any[]) => {
            const confirmed = window.confirm(message);
            if (confirmed) {
                originalReplace(...args);
            }
        };

        return () => {
            navigator.push = originalPush;
            navigator.replace = originalReplace;
        };
    }, [when, message, navigator]);
}