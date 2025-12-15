// src/vite-env.d.ts
/// <reference types="vite/client" />

declare module '@extjs/reactor' {
    export const Viewport: any;
    export const Panel: any;
    export const TabPanel: any;
    export const Grid: any;
    export const TreePanel: any;
    export const Container: any;
    export const Button: any;
    export const ComboBox: any;
    export const FieldSet: any;
    export const Window: any;
    export const FormPanel: any;
    export const TextField: any;
    export const TextArea: any;
    export const DateField: any;
    export const SliderField: any;
    export const Reactor: any;
}

declare module '@extjs/ext-react' {
    export const launch: any;
}

interface Window {
    viewRequest?: (id: string) => void;
    editPolicy?: (id: string) => void;
}

declare module '*.css' {
    const content: { [className: string]: string };
    export default content;
}

declare module '*.scss' {
    const content: { [className: string]: string };
    export default content;
}

declare module '*.svg' {
    const content: string;
    export default content;
}