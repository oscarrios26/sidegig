
declare module "*.css" {
    const content: { [className: string]: string };
    export default content;
}

declare module 'randomstring' {
    export interface GenerateOptions {
        length?: number;
        readable?: boolean;
        charset?: 'alphanumeric' | 'alphabetic' | 'numeric' | 'hex' | string;
        capitalization?: 'lowercase' | 'uppercase';
    }

    export function generate(options?: GenerateOptions | number): string;
}
