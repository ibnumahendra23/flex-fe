export function generateInitialName(name: string): string {
    if (!name) return "";
    const words = name.trim().split(" ");
    if (words.length === 1) {
        return words[0].charAt(0).toUpperCase();
    } else {
        return (
            words[0].charAt(0).toUpperCase() +
            words[words.length - 1].charAt(0).toUpperCase()
        );
    }
}

// generate image by initials using ui-avatars
export function generateInitialsImage(name: string, size: number = 128): string {
    const initials = generateInitialName(name);
    return `https://ui-avatars.com/api/?name=${initials}&size=${size}&background=random&color=fff&font-size=0.5&rounded=true`;
}