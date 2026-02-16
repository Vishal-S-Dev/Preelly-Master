
export const getFontFamily = (basefont = 'Inter', weight) => {
    switch (weight) {
        case '100':
            return `${basefont}-Thin`;
        case '200':
            return `${basefont}-ExtraLight`;
        case '300':
            return `${basefont}-Light`;
        case '400':
        case 'normal':
            return `${basefont}-Regular`;
        case '500':
            return `${basefont}-Medium`;
        case '600':
            return `${basefont}-SemiBold`;
        case '700':
        case 'bold':
            return `${basefont}-Bold`;

    }
}
