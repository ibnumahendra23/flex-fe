import { GroupBase, StylesConfig } from "react-select";


export interface Option {
    readonly label: string;
    readonly value: string;
}


export const selectStyles: StylesConfig<Option, boolean, GroupBase<Option>> = {
    control: (provided, state) => ({
        ...provided,
        border: state.isFocused
            ? "1px solid hsl(var(--primary))"
            : "1px solid hsl(var(--input))",
        borderRadius: "0.375rem",
        backgroundColor: "hsl(var(--background))",
        boxShadow: "none",
        padding: "0px",
        minHeight: "40px",
        fontSize: "0.875rem",
        color: "hsl(var(--foreground))",
        cursor: "text",
        "&:hover": {
            border: "1px solid hsl(var(--input))",
        },
    }),
    valueContainer: (provided) => ({
        ...provided,
        padding: "0 0.75rem",
    }),
    input: (provided) => ({
        ...provided,
        margin: "0px",
        padding: "0",
    }),
    placeholder: (provided) => ({
        ...provided,
        color: "hsl(var(--muted-foreground))",
        fontSize: "0.875rem",
    }),
    singleValue: (provided) => ({
        ...provided,
        color: "hsl(var(--foreground))",
        fontSize: "0.875rem",
    }),
    option: (provided, state) => ({
        ...provided,
        backgroundColor: state.isSelected
            ? "hsl(var(--primary))"
            : state.isFocused
                ? "hsl(var(--primary) / 0.1)"
                : "white",
        color: state.isSelected ? "white" : "hsl(var(--foreground))",
        fontSize: "0.875rem",
        cursor: "pointer",
    }),
    menu: (provided) => ({
        ...provided,
        borderRadius: "0.375rem",
        marginTop: "4px",
        zIndex: 20,
    }),
    menuPortal: (base) => ({ ...base, zIndex: 9999 }),
    indicatorsContainer: (provided) => ({
        ...provided,
        paddingRight: "0.5rem",
    }),
    multiValue: (provided) => ({
        ...provided,
        backgroundColor: "hsl(var(--primary) / 0.1)",
        borderRadius: "0.375rem",
        padding: "0.25rem 0.5rem",
    }),
    multiValueLabel: (provided) => ({
        ...provided,
        fontSize: "0.875rem",
    }),
    clearIndicator: (provided) => ({
        ...provided,
        color: "hsl(var(--muted-foreground))",
        "&:hover": {
            color: "hsl(var(--foreground))",
        },
        cursor: "pointer",
    }),
    multiValueRemove: (provided) => ({
        ...provided,
        color: "hsl(var(--muted-foreground))",
        "&:hover": {
            color: "hsl(var(--foreground))",
        },
        borderRadius: "0.375rem",
        padding: "0.25rem",
    }),
}