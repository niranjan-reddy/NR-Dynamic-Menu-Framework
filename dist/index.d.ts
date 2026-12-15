export interface MenuItem {
    id: string;
    label: string;
    href?: string;
    icon?: string;
    children?: MenuItem[];
}
export interface MenuMap {
    version: string;
    items: MenuItem[];
}
export interface MenuConfig {
    version: string;
    layout?: 'sidebar' | 'header' | 'hamburger';
    language?: string;
    webFramework?: string;
    colors?: {
        background?: string;
        text?: string;
        accent?: string;
    };
    size?: string;
}
export interface MenuOptions {
    mapUrl?: string;
    configUrl?: string;
    onNavigate?: (item: MenuItem, event: MouseEvent) => void;
}
export interface MenuController {
    destroy(): void;
}
export declare function createMenu(container: HTMLElement, options?: MenuOptions): Promise<MenuController>;
