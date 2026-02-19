export type CountrySelectorProps = {
    value: string;
    onChange: (pais: string) => void;
};

export type Country = {
    code: string;
    name: string;
    flag: string;
};
